const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const productoModel = require("../models/productoModel");

// Asegurar carpeta de uploads
const uploadDir = path.join(__dirname, "..", "public", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Configuración multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// --- RUTAS ---

// Listar productos
router.get("/", (req, res) => {
  productoModel.obtenerTodos((err, productos) => {
    if (err) {
      console.error("DB error obtenerTodos:", err);
      return res.status(500).send("Error al obtener productos");
    }
    res.render("index", { productos });
  });
});

// Mostrar formulario crear
router.get("/crear", (req, res) => {
  res.render("crear");
});

// Crear producto
router.post("/crear", upload.single("imagen"), (req, res) => {
  const { nombre, descripcion, precio } = req.body;
  const nuevo = {
    nombre,
    descripcion,
    precio: precio || 0,
    imagen: req.file ? req.file.filename : null
  };

  productoModel.crear(nuevo, (err) => {
    if (err) {
      console.error("DB error crear:", err);
      // si hubo archivo subido, eliminarlo para no dejar archivos huérfanos
      if (req.file) {
        fs.unlink(path.join(uploadDir, req.file.filename), e => { if (e) console.error("eliminar archivo:", e); });
      }
      return res.status(500).send("Error al guardar el producto");
    }
    res.redirect("/productos");
  });
});

// Formulario editar
router.get("/editar/:id", (req, res) => {
  productoModel.obtenerPorId(req.params.id, (err, rows) => {
    if (err) {
      console.error("DB error obtenerPorId:", err);
      return res.status(500).send("Error");
    }
    if (!rows || rows.length === 0) return res.status(404).send("Producto no encontrado");
    res.render("editar", { producto: rows[0] });
  });
});

// Guardar edición
router.post("/editar/:id", upload.single("imagen"), (req, res) => {
  const { nombre, descripcion, precio } = req.body;
  const datos = { nombre, descripcion, precio };
  if (req.file) datos.imagen = req.file.filename;

  productoModel.actualizar(req.params.id, datos, (err) => {
    if (err) {
      console.error("DB error actualizar:", err);
      if (req.file) fs.unlink(path.join(uploadDir, req.file.filename), e => { if (e) console.error(e); });
      return res.status(500).send("Error al actualizar producto");
    }
    res.redirect("/productos");
  });
});

// Eliminar producto (y su imagen)
router.get("/eliminar/:id", (req, res) => {
  productoModel.obtenerPorId(req.params.id, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Error");
    }
    if (rows && rows[0] && rows[0].imagen) {
      const filePath = path.join(uploadDir, rows[0].imagen);
      fs.unlink(filePath, (e) => { if (e && e.code !== 'ENOENT') console.error("Eliminar imagen:", e); });
    }
    productoModel.eliminar(req.params.id, (err) => {
      if (err) {
        console.error("DB error eliminar:", err);
        return res.status(500).send("Error al eliminar");
      }
      res.redirect("/productos");
    });
  });
});

module.exports = router;
