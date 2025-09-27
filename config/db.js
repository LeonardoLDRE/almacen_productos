const mysql = require("mysql");
const conexion = mysql.createConnection({
    host:"localhost",
    user: "leonardo",
    password: "76811927",
    database: "almacen"
});

conexion.connect((err) =>{
    if (err) {
        console.error("Error de conexion a MYSQL:", err);
        return;
    }
        console.log("conexion a MYSQL");

});

module.exports = conexion;