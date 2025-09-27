const express = require("express");
const path = require("path");

const app = express();

app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));


app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Rutas
const productosRoutes = require("./routes/productos");
app.use("/productos", productosRoutes);

app.get("/", (req, res) => res.redirect("/productos"));

// middleware de error (captura errores pasados con next(err))
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).send("Error interno del servidor");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
