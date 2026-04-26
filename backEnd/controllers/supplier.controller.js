import Supplier from "../models/suppliers.js";

// Get all suppliers with pagination & search
export const getSuppliers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10, paymentType } = req.query;
    const skip = (page - 1) * limit;
    let query = {};

    // 1. Search condition (if provided)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
      ];
    }

    // 2. Payment type filter (if provided and not "all")
    if (paymentType && paymentType !== "all") {
      query.paymentType = paymentType;
    }

    const suppliers = await Supplier.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Supplier.countDocuments(query);

    res.status(200).json({
      success: true,
      message: "تم جلب الموردين بنجاح",
      data: suppliers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "خطأ في الخادم الداخلي" });
  }
};
// Get single supplier by ID
export const getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;
    const supplier = await Supplier.findById(id);
    if (!supplier) {
      return res.status(404).json({ message: "المورد غير موجود" });
    }
    res.status(200).json({
      success: true,
      data: supplier,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "خطأ في الخادم الداخلي" });
  }
};

// Create new supplier
export const createSupplier = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      address,
      paymentType,
      notes,
      status,
      outstandingBalance,
      lastOrder,
    } = req.body;

    // Required fields validation
    if (!name || !phone || !email || !address || !paymentType) {
      return res
        .status(400)
        .json({ message: "جميع الحقول المطلوبة يجب أن تُعبأ" });
    }

    // Optional fields validation
    if (outstandingBalance !== undefined && outstandingBalance < 0) {
      return res
        .status(400)
        .json({ message: "الرصيد المستحق لا يمكن أن يكون سالباً" });
    }

    const newSupplier = new Supplier({
      name,
      phone,
      email,
      address,
      paymentType,
      notes: notes || "",
      status: status || "active",
      outstandingBalance:
        outstandingBalance !== undefined ? outstandingBalance : 0,
      lastOrder: lastOrder || null,
    });

    await newSupplier.save();
    res.status(201).json({
      success: true,
      message: "تم إضافة المورد بنجاح",
      data: newSupplier,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "خطأ في الخادم الداخلي" });
  }
};

// Update supplier
export const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      phone,
      email,
      address,
      paymentType,
      notes,
      status,
      outstandingBalance,
      lastOrder,
    } = req.body;

    // Validate outstandingBalance if provided
    if (outstandingBalance !== undefined && outstandingBalance < 0) {
      return res
        .status(400)
        .json({ message: "الرصيد المستحق لا يمكن أن يكون سالباً" });
    }

    // Build update object (only include fields that are provided)
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (email !== undefined) updateData.email = email;
    if (address !== undefined) updateData.address = address;
    if (paymentType !== undefined) updateData.paymentType = paymentType;
    if (notes !== undefined) updateData.notes = notes;
    if (status !== undefined) updateData.status = status;
    if (outstandingBalance !== undefined)
      updateData.outstandingBalance = outstandingBalance;
    if (lastOrder !== undefined) updateData.lastOrder = lastOrder;

    const updatedSupplier = await Supplier.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedSupplier) {
      return res.status(404).json({ message: "المورد غير موجود" });
    }

    res.status(200).json({
      success: true,
      message: "تم تحديث المورد بنجاح",
      data: updatedSupplier,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "خطأ في الخادم الداخلي" });
  }
};

// Delete supplier
export const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Supplier.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "المورد غير موجود" });
    }
    res.status(200).json({
      success: true,
      message: "تم حذف المورد بنجاح",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "خطأ في الخادم الداخلي" });
  }
};


// Toggle supplier status (active/inactive)
export const toggleSupplierStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // expect { status: "active" } or { status: "inactive" }

    if (!status || !["active", "inactive"].includes(status)) {
      return res.status(400).json({
        message: "الحالة غير صالحة. يجب أن تكون 'active' أو 'inactive'",
      });
    }

    const updatedSupplier = await Supplier.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedSupplier) {
      return res.status(404).json({ message: "المورد غير موجود" });
    }

    res.status(200).json({
      success: true,
      message: `تم ${status === "active" ? "تنشيط" : "تعطيل"} المورد بنجاح`,
      data: updatedSupplier,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "خطأ في الخادم الداخلي" });
  }
};