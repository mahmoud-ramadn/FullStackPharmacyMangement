import Purchase from "../models/Purchase.js";
import Medicines from "../models/Medicines.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Recalculate subtotal for each item and derive totalAmount.
 * discount and tax are treated as flat amounts (not percentages).
 */
function calcTotals(items, discount = 0, tax = 0) {
  const enrichedItems = items.map((item) => ({
    ...item,
    subtotal: Number(item.quantity) * Number(item.purchasePrice),
  }));
  const subtotal = enrichedItems.reduce((acc, i) => acc + i.subtotal, 0);
  const totalAmount = subtotal - Number(discount) + Number(tax);
  return { enrichedItems, totalAmount };
}

/**
 * Increment (or decrement when delta is negative) stock for each item.
 */
async function adjustStock(items, multiplier = 1) {
  const ops = items.map((item) =>
    Medicines.findByIdAndUpdate(item.productId, {
      $inc: { quantity: item.quantity * multiplier },
    })
  );
  await Promise.all(ops);
}

// ─── Controllers ──────────────────────────────────────────────────────────────

// GET /api/purchases
export const GetPurchases = async (req, res) => {
  try {
    const { search, page = 1, limit = 10, paymentStatus } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    let matchStage = {};
    if (paymentStatus && paymentStatus !== "all") {
      matchStage.paymentStatus = paymentStatus;
    }

    // Build aggregation to allow searching by populated supplier name
    const pipeline = [
      {
        $lookup: {
          from: "suppliers",
          localField: "supplierId",
          foreignField: "_id",
          as: "supplier",
        },
      },
      { $unwind: { path: "$supplier", preserveNullAndEmptyArrays: true } },
    ];

    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { invoiceNumber: { $regex: search, $options: "i" } },
            { "supplier.name": { $regex: search, $options: "i" } },
          ],
        },
      });
    }

    if (Object.keys(matchStage).length) {
      pipeline.push({ $match: matchStage });
    }

    const countPipeline = [...pipeline, { $count: "total" }];
    const dataPipeline = [
      ...pipeline,
      { $sort: { purchaseDate: -1 } },
      { $skip: skip },
      { $limit: Number(limit) },
    ];

    const [countResult, purchases] = await Promise.all([
      Purchase.aggregate(countPipeline),
      Purchase.aggregate(dataPipeline),
    ]);

    const total = countResult[0]?.total || 0;

    res.status(200).json({
      success: true,
      data: purchases,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("GetPurchases error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};




// GET /api/purchases/:id
export const GetPurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate("supplierId", "name phone email")
      .populate("items.productId", "name category");

    if (!purchase) {
      return res.status(404).json({ message: "Purchase not found" });
    }

    res.status(200).json({ success: true, data: purchase });
  } catch (error) {
    console.error("GetPurchase error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// POST /api/purchases
export const CreatePurchase = async (req, res) => {
  try {
    const {
      invoiceNumber,
      supplierId,
      items,
      discount,
      tax,
      paymentStatus,
      purchaseDate,
      notes,
    } = req.body;

    if (!items || items.length === 0) {
      return res
        .status(400)
        .json({ message: "A purchase must contain at least one item." });
    }

    const { enrichedItems, totalAmount } = calcTotals(items, discount, tax);

    const purchase = new Purchase({
      invoiceNumber,
      supplierId,
      items: enrichedItems,
      discount: discount || 0,
      tax: tax || 0,
      totalAmount,
      paymentStatus: paymentStatus || "Unpaid",
      purchaseDate: purchaseDate || new Date(),
      notes: notes || "",
    });

    const saved = await purchase.save();

    // ✅ Increase inventory stock for every purchased item
    await adjustStock(enrichedItems, +1);

    res.status(201).json({
      success: true,
      message: "Purchase created successfully",
      data: saved,
    });
  } catch (error) {
    console.error("CreatePurchase error:", error);
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "Invoice number already exists." });
    }
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// PATCH /api/purchases/:id
export const UpdatePurchase = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await Purchase.findById(id);

    if (!existing) {
      return res.status(404).json({ message: "Purchase not found" });
    }

    const {
      invoiceNumber,
      supplierId,
      items,
      discount,
      tax,
      paymentStatus,
      purchaseDate,
      notes,
    } = req.body;

    // Reverse old stock
    await adjustStock(existing.items, -1);

    const { enrichedItems, totalAmount } = calcTotals(
      items || existing.items,
      discount ?? existing.discount,
      tax ?? existing.tax
    );

    const updated = await Purchase.findByIdAndUpdate(
      id,
      {
        $set: {
          invoiceNumber: invoiceNumber ?? existing.invoiceNumber,
          supplierId: supplierId ?? existing.supplierId,
          items: enrichedItems,
          discount: discount ?? existing.discount,
          tax: tax ?? existing.tax,
          totalAmount,
          paymentStatus: paymentStatus ?? existing.paymentStatus,
          purchaseDate: purchaseDate ?? existing.purchaseDate,
          notes: notes ?? existing.notes,
        },
      },
      { new: true, runValidators: true }
    );

    // Apply new stock
    await adjustStock(enrichedItems, +1);

    res.status(200).json({
      success: true,
      message: "Purchase updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("UpdatePurchase error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// DELETE /api/purchases/:id
export const DeletePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id);

    if (!purchase) {
      return res.status(404).json({ message: "Purchase not found" });
    }

    // ✅ Reverse inventory increments before deleting
    await adjustStock(purchase.items, -1);

    await Purchase.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Purchase deleted successfully",
    });
  } catch (error) {
    console.error("DeletePurchase error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
