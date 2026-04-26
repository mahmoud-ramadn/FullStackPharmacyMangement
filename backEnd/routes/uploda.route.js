import { upload, cloudinary } from "../lib/cloudinary.js";

// ── Single image ──────────────────────────────────────
router.post("/", authenticate, upload.single("image"), async (req, res) => {
  try {
    const { name, price } = req.body;

    const product = await ProductModel.create({
      name,
      price,
      image: req.file?.path, // Cloudinary URL
      imagePublicId: req.file?.filename, // to delete later
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Update with image ─────────────────────────────────
router.put("/:id", authenticate, upload.single("image"), async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Not found" });

    // Delete old image from Cloudinary if new one uploaded
    if (req.file && product.imagePublicId) {
      await cloudinary.uploader.destroy(product.imagePublicId);
    }

    product.name = req.body.name || product.name;
    product.image = req.file?.path || product.image;
    product.imagePublicId = req.file?.filename || product.imagePublicId;

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── Delete with image ─────────────────────────────────
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Not found" });

    // Delete image from Cloudinary
    if (product.imagePublicId) {
      await cloudinary.uploader.destroy(product.imagePublicId);
    }

    await product.deleteOne();
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
