// part 3

const express = require("express");
const mysql = require("mysql2");
const app = express();
const port = 3000;

const connection = mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "root",
});

connection.connect((err) => {
  if (err) {
    console.log(`error connecting database ${err.message}`);
    return;
  }
  console.log("connected to database");
});

connection.query("CREATE DATABASE IF NOT EXISTS RetailStore", (err) => {
  if (err) {
    console.log("there is some problem", err.message);
    return;
  }
  console.log("Data base was created succefully");
});

connection.query("USE RetailStore", (err) => {
  if (err) {
    console.log("there is some problem", err);
    return;
  }

  const createSupplier = `CREATE TABLE IF NOT EXISTS supplier (
    supplierID INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY UNIQUE , 
    supplier_name  VARCHAR(255) NOT NULL , 
    contact_number VARCHAR(255) NOT NULL 
)`;

  connection.query(createSupplier, (err) => {
    if (err) {
      console.log("there is some problem", err);
      throw err;
    }
    console.log("supplier table created");

    const createProduct = `CREATE TABLE IF NOT EXISTS products (
    productID INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY UNIQUE , 
    product_name  VARCHAR(255) , 
    price   DECIMAL NOT NULL , 
    stock_Quantity INT(11),
    supplierID INT,
    FOREIGN KEY (supplierID) REFERENCES supplier(supplierID)
)
`;
    connection.query(createProduct, (err) => {
      if (err) {
        console.log("there is some problem", err);
        throw err;
      }
      console.log("PRODUCT table created");

      const createSales = `CREATE TABLE IF NOT EXISTS sales (
    salesID INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY UNIQUE , 
    quantitySold INT NOT NULL , 
    productID INT,
    FOREIGN KEY (productID) REFERENCES products(productID)

)`;

      connection.query(createSales, (err) => {
        if (err) {
          console.log("there is some problem", err);
          throw err;
        }
        console.log("sales table created");
      });
    });
  });
});

// 2-Add a column “Category” to the Products table.

app.post("/add-column-category", (req, res) => {
  connection.execute(
    "ALTER TABLE PRODUCTS ADD category VARCHAR(50)",
    (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "the coloumn already exists", erroR: err.message });
      }
      res.status(500).json({ message: "the coloumn was added succesfully" });
    },
  );
});

//3- remove a column “Category” to the Products table.

app.delete("/remove-column-category", (req, res) => {
  connection.execute("ALTER TABLE PRODUCTS DROP category ", (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "the coloumn already not exists",
        erroR: err.message,
      });
    }
    res.status(500).json({ message: "the coloumn was remvoed succesfully" });
  });
});

//4-Change “ContactNumber” column in Suppliers to VARCHAR (15).
app.patch("/change-varchar", (req, res) => {
  connection.execute(
    "ALTER TABLE supplier MODIFY contact_number VARCHAR(15) ",
    (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "VAR CHAR ALREADY 15", erroR: err.message });
      }
      res
        .status(500)
        .json({ message: "contact_number was modified succesfully" });
    },
  );
});

//5- Add a NOT NULL constraint to ProductName.
app.post("/add-not-null", (req, res) => {
  connection.execute(
    "ALTER TABLE products MODIFY product_name VARCHAR(255) NOT NULL ",
    (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "already not null", erroR: err.message });
      }
      res.status(500).json({ message: "changed succefully to not null" });
    },
  );
});

// 6- Perform Basic Inserts: (0.5 Grade)
// a. Add a supplier with the name 'FreshFoods' and contact number '01001234567'.
// b. Insert the following three products, all provided by 'FreshFoods':
// i. 'Milk' with a price of 15.00 and stock quantity of 50.
// ii. 'Bread' with a price of 10.00 and stock quantity of 30.
// iii. 'Eggs' with a price of 20.00 and stock quantity of 40.

app.post("/add-freshfoods", (req, res) => {
  connection.query(
    "INSERT INTO supplier (supplier_name,contact_number) VALUES (?,?) ",
    ["FreshFoods", "01001234567"],
    (err, results) => {
      if (err) {
        return res.status(500).json({ erroR: err.message });
      }
      console.log("FRESH FOOD ADDED SUCCESFULLY");
      //   console.log(results.insertId);
      const supplierID = results.insertId;
      const products = [
        ["milk", 15.0, 50, supplierID],
        ["bread", 10.0, 30, supplierID],
        ["egg", 20.0, 40, supplierID],
      ];

      connection.query(
        "INSERT INTO products (product_name,price,stock_Quantity,supplierID ) VALUES ?",
        [products],
        (err) => {
          if (err) {
            return res.status(500).json({ erroR: err.message });
          }
          res.status(500).json({ message: "INSERTED SUCCESFULLY" });
        },
      );
    },
  );
});

// 7- Update the price of 'Bread' to 25.00.
app.patch("/change-price", (req, res) => {
  connection.execute(
    "UPDATE products SET price =25.00 WHERE product_name = 'bread'",
    (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "not changed", erroR: err.message });
      }
      res.status(500).json({ message: "was changed succesfully" });
    },
  );
});

//8- Delete the product 'Eggs'. (0.5 Grade)
app.delete("/delete-egg", (req, res) => {
  connection.execute(
    "DELETE FROM products WHERe product_name = 'egg'",
    (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "not deleted", erroR: err.message });
      }
      res.status(500).json({ message: "was deleted succesfully", results });
    },
  );
});

//9- Retrieve the total quantity sold for each product.

//10-Get the product with the highest stock.

app.get("/highest-stock", (req, res) => {
  connection.execute(
    "SELECT * FROM products ORDER BY stock_quantity DESC LIMIT 1",
    (err, results) => {
      if (err) {
        throw err;
      }
      res.status(500).json({ message: "was changed succesfully", results });
    },
  );
});

//11-Find suppliers with names starting with 'F'.

app.get("/find-supplier", (req, res) => {
  connection.execute(
    "SELECT * FROM supplier WHERE supplier_name LIKE 'F%'",
    (err, results) => {
      if (err) {
        throw err;
      }
      res.status(500).json({ results });
    },
  );
});

// 12-Show all products that have never been sold.
// 13-Get all sales along with product name and sale date.

// 14-Create a user “store_manager” and give them SELECT, INSERT, and UPDATE permissions on all tables.
app.post("/create-user", (req, res) => {
  connection.query(
    "CREATE USER 'store_managerV3'@'localhost' IDENTIFIED BY 'PASSWORD123'",
    (err, results) => {
      if (err) {
        return res
          .status(200)
          .json({ message: "not created user already created before", erroR: err.message });
      }

      //SELECT, INSERT, and UPDATE permissions on all tables.
      connection.query(
        "GRANT SELECT,INSERT,UPDATE ON retailstore.* TO 'store_managerV3'@'localhost'",
        (err, results) => {
          if (err) {
            throw err;
          }
          res.status(201).json({ message: "premission succesfully", results });
        },
      );
    },
  );
});


//15-Revoke UPDATE permission from “store_manager”.

app.delete("/revoke-update", (req, res) => {
  connection.execute(
    "REVOKE UPDATE ON retailstore.* FROM 'store_manager'@'localhost'",
    (err, results) => {
      if (err) {
        throw err;
      }
      res.status(500).json({ message: "was changed succesfully", results });
    },
  );
});

//16-Grant DELETE permission to “store_manager” only on the Sales table.

app.delete("/delete-sales", (req, res) => {
  connection.execute(
    "GRANT DELETE ON retailstore.sales TO 'store_managerV3'@'localhost'",
    (err, results) => {
      if (err) {
        throw err;
      }
      res.status(500).json({ message: "was changed succesfully", results });
    },
  );
});


app.get("/", (req, res) => {
  connection.execute("SELECT * FROM USERS;", (err, results) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "error fetching users", erroR: err.message });
    }
    return res
      .status(500)
      .json({ message: "users fetched successfully", users: results });
  });
});

app.listen(port, () => {
  console.log(`server is running on ${port}`);
});
