CREATE TABLE IF NOT EXISTS supplier (
    supplierID INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY UNIQUE , 
    supplier_name  VARCHAR(255) NOT NULL , 
    contact_number VARCHAR(255) NOT NULL , 
  
)


CREATE TABLE IF NOT EXISTS products (
    productID INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY UNIQUE , 
    product_name  VARCHAR(255) , 
    price   DECIMAL NOT NULL , 
    stock_Quantity INT(11),
    supplierID INT,
    FOREIGN KEY (supplierID) REFERENCES supplier(supplierID)
    
)

CREATE TABLE IF NOT EXISTS sales (
    salesID INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY UNIQUE , 
    quantitySold INT NOT NULL , 
    productID INT,
    FOREIGN KEY (productID) REFERENCES products(productID)
    
)

