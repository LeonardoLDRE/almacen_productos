const db = require("../config/db");

module.exports = {
  obtenerTodos(callback) {
    db.query("SELECT * FROM productos", callback);
  },

  crear(datos, callback) {
    db.query("INSERT INTO productos SET ?", datos, callback);
  },

  obtenerPorId(id, callback) {
    db.query("SELECT * FROM productos WHERE id = ?", [id], callback);
  },

  actualizar(id, datos, callback) {
    db.query("UPDATE productos SET ? WHERE id = ?", [datos, id], callback);
  },

  eliminar(id, callback) {
    db.query("DELETE FROM productos WHERE id = ?", [id], callback);
  }
};
