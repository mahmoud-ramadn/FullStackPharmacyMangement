import Sales from "../models/Sales.js";


export const GetSales = async (req, res) => {
  try {
  const { search, page = 1, limit = 5 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { invoiceNumber: { $regex: search, $options: "i" } },
          { customerName: { $regex: search, $options: "i" } },
          { medicineName: { $regex: search, $options: "i" } },
          { paymentMethod: { $regex: search, $options: "i" } },
        ],
      };
    }

    const sales = await Sales.find(query)
      .skip(skip)
      .limit(Number(limit));
    const total = await Sales.countDocuments(query);

    res.status(200).json({
      success: true,
      data: sales,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching sales:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }

};

export const CreateSale = async (req, res) => {
  try {
    const {
      invoiceNumber,
      date,
      customerName,
      medicineName,
      quantity,
      unitPrice,
      total,
      paymentMethod,
    } = req.body;

    const newSale = new Sales({
      invoiceNumber,
      date,
      customerName,
      medicineName,
      quantity,
      unitPrice,
      total,
      paymentMethod,
    });

    const savedSale = await newSale.save();
    res.status(201).json({ message: "Sale created successfully", data: savedSale });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// Get a single sale
export const GetSale = async (req, res) => {
  try {
    const { id } = req.params;
    const sale = await Sales.findById(id);

    if (!sale) {
      return res.status(404).json({ message: "Sale not found" });
    }

    res.status(200).json({ data: sale });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// Update a sale
export const UpdateSale = async (req, res) => {
  try {
    const { id } = req.params;
    
    const updatedSale = await Sales.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedSale) {
      return res.status(404).json({ message: "Sale not found" });
    }

    res.status(200).json({ message: "Sale updated successfully", data: updatedSale });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// Delete a sale
export const DeleteSale = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedSale = await Sales.findByIdAndDelete(id);

    if (!deletedSale) {
      return res.status(404).json({ message: "Sale not found" });
    }

    res.status(200).json({ message: "Sale deleted successfully", success: true });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
