-- drop schema TPM_EC;
create schema TPM_EC;

USE TPM_EC;


CREATE TABLE USER (
		User_ID VARCHAR(255) unique not null PRIMARY KEY,
		Phone_Number VARCHAR(20),
		FName VARCHAR(50),
		LName VARCHAR(50),
		Date_of_birth DATE,
		Email VARCHAR(100) unique not null,
		Password VARCHAR(255),
		Email_Verified TINYINT(1) DEFAULT 0,
		IsSeller BOOLEAN,
        Shop_name VARCHAR(255),
        Shop_image VARCHAR(500),
        Shop_address VARCHAR(255)
);

CREATE TABLE USER_ADDRESS(
		Address VARCHAR(255),
        User_ID VARCHAR(255) PRIMARY KEY,
        foreign key(User_ID) references USER(User_ID)
);

CREATE TABLE CATEGORY(
        Category_ID INT AUTO_INCREMENT PRIMARY KEY,
        Category_name varchar(255)
);

CREATE TABLE REGIONS(
    Region_id INT AUTO_INCREMENT PRIMARY KEY,
    Region_name VARCHAR(255) NOT NULL
);

-- Creating a table for provinces in Japan, linked to regions
CREATE TABLE PROVINCES(
    Province_id INT AUTO_INCREMENT PRIMARY KEY,
    Province_name VARCHAR(255) NOT NULL,
    Region_id INT,
    FOREIGN KEY (Region_id) REFERENCES REGIONS(Region_id)
);

CREATE TABLE PRODUCT(
		Product_ID INT AUTO_INCREMENT PRIMARY KEY,
        Seller_ID VARCHAR(255),
        Product_title VARCHAR(255),
        Product_description VARCHAR(255),
        totalLike int DEFAULT 0,
        TotalOrder int DEFAULT 0,
        Category_ID INT,
        region_id INT,
        province_id INT,
        foreign key(Seller_ID) references USER(User_ID),
        foreign key(Category_ID) references CATEGORY(Category_ID),
        foreign key(region_id) references REGIONS(Region_id),
        foreign key(province_id) references PROVINCES(Province_id)
);

CREATE TABLE PRODUCT_OPTION(
		Product_ID INT,
        Option_name varchar (255),
        Option_price DECIMAL(10,2),
        Option_number INT,
        IsValid boolean DEFAULT TRUE,
        Quantity INT,
        FreeshipCondition INT DEFAULT 0,
        QuantityOfGoodsSold INT DEFAULT 0,
        primary key(Product_ID,Option_number),
        foreign key(Product_ID) references PRODUCT(Product_ID) on delete cascade
);

CREATE TABLE PRODUCT_DETAIL_DESCRIPTION(
        Product_ID INT,
        Title TEXT,
        Content TEXT,
        Description_number INT,
        primary key(Product_ID,Description_number),
        foreign key(Product_ID) references PRODUCT(Product_ID) on delete cascade
);

CREATE TABLE PRODUCT_IMAGE(
		Product_ID INT,
        Image_url VARCHAR(255),
        primary key(Product_ID,Image_url),
        foreign key(Product_ID) references PRODUCT(Product_ID) on delete cascade
);

CREATE TABLE PRODUCT_RATING(
		Product_ID INT,
        User_ID varchar(255),
        Rate_value INT,
        primary key(Product_ID,User_ID),
        foreign key (Product_ID) references PRODUCT(Product_ID) on delete cascade,
        foreign key (User_ID) references USER(User_ID) on delete cascade
);

CREATE TABLE PRODUCT_LIKED(
		Product_ID INT,
        User_ID varchar(255),
        primary key(Product_ID,User_ID),
        foreign key (Product_ID) references PRODUCT(Product_ID) on delete cascade,
        foreign key (User_ID) references USER(User_ID) on delete cascade
);

CREATE TABLE PRODUCT_COMMENT(
        Product_ID INT,
        User_ID varchar(255),
        Comment TEXT,
        Comment_date DATE,
        primary key(Product_ID,User_ID),
        foreign key (Product_ID) references PRODUCT(Product_ID) on delete cascade,
        foreign key (User_ID) references USER(User_ID) on delete cascade
);

CREATE TABLE USER_CART(
		Product_ID INT,
        User_ID varchar(255),
        Quantity INT,
        Option_number INT,
		foreign key (Product_ID) references PRODUCT(Product_ID) on delete cascade,
        foreign key (User_ID) references USER(User_ID) on delete cascade,
        primary key(User_ID,Product_ID,Option_number)
);

CREATE TABLE SHIPPING_COMPANY(
    Company_ID int AUTO_INCREMENT,
    Company_name varchar(255),
    Price decimal(10, 2),
    Note text,
    PRIMARY KEY (Company_ID)
);

CREATE TABLE PAYMENT_METHOD(
    Method_ID int AUTO_INCREMENT,
    Method_name varchar(255),
    Note text,
    PRIMARY KEY (Method_ID)
);

CREATE TABLE ORDER_TABLE(
		Order_ID INT AUTO_INCREMENT PRIMARY KEY,
        Seller_ID varchar(255) not null,
        Customer_ID varchar(255) not null,
        Address varchar(255) not null,
        Total_price decimal(10,2),
        Total_quantity INT,
        Ship_code varchar(255),
        Order_date DATE,
        Expected_delivery_date DATE,
        Shipping_company_ID int,
        Payment_method_id int,
        Status Enum('Waiting confirmation','Packiging','Shipping','Complete','Reject'),
        foreign key (Seller_ID) references USER(User_ID),
        foreign key (Customer_ID) references USER(User_ID),
        foreign key (Shipping_company_ID) references SHIPPING_COMPANY(Company_ID),
        foreign key (Payment_method_id) references PAYMENT_METHOD(Method_ID)
);

CREATE TABLE ORDER_ITEM(
		Order_ID INT,
        Product_ID INT,
        Option_number INT,
        Quantity INT,
        QuantityOfGoodsSold Int,
        Discount_percentage DECIMAL(10,2),
        Original_price DECIMAL(10,2),
        Final_price DECIMAL(10,2),
        primary key(Order_ID,Product_ID,Option_number)
);






create table SHIPPING_COMPANY_OF_SELLER(
	Company_ID int,
    Seller_ID varchar(255),
    primary key (Seller_ID,Company_ID),
    foreign key (Company_ID) references SHIPPING_COMPANY(Company_ID),
    foreign key (Seller_ID) references USER(User_ID)
);

create table PAYMENT_METHOD_OF_SELLER(
	Method_ID int,
    Seller_ID varchar(255),
    primary key (Seller_ID,Method_ID),
    foreign key (Method_ID) references PAYMENT_METHOD(Method_ID),
    foreign key (Seller_ID) references USER(User_ID)
);

CREATE TABLE SHOP_VOUCHER (
    Voucher_ID INT AUTO_INCREMENT PRIMARY KEY,
    Seller_ID VARCHAR(255) NOT NULL,
    Voucher_Name VARCHAR(255) NOT NULL,
    Type ENUM('Percentage', 'Fixed') NOT NULL,
    Discount_Value DECIMAL(10, 2) NOT NULL,
    Min_Order_Value DECIMAL(10, 2) DEFAULT 0,
    Start DATE,
    End DATE,
    Quantity INT DEFAULT 0,
    Used INT DEFAULT 0,
    Created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Seller_ID) REFERENCES USER(User_ID) ON DELETE CASCADE,
    INDEX idx_seller (Seller_ID),
    INDEX idx_end_date (End)
);

CREATE TABLE VERIFICATION_CODES (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    code VARCHAR(6) NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_email (email),
    INDEX idx_email_code (email, code),
    INDEX idx_expires_at (expires_at)
);

CREATE TABLE USER_GROUPS (
    User_ID VARCHAR(255) NOT NULL,
    Group_Name VARCHAR(50) NOT NULL,
    PRIMARY KEY (User_ID, Group_Name),
    FOREIGN KEY (User_ID) REFERENCES USER(User_ID) ON DELETE CASCADE
);

INSERT INTO REGIONS (Region_name) VALUES
('Hokkaido'),
('Tohoku'),
('Kanto'),
('Chubu'),
('Kinki (Kansai)'),
('Chugoku'),
('Shikoku'),
('Kyushu (including Okinawa)');

INSERT INTO PROVINCES (Province_name, Region_id) VALUES
('Hokkaido', 1),
('Aomori', 2),
('Iwate', 2),
('Miyagi', 2),
('Akita', 2),
('Yamagata', 2),
('Fukushima', 2),
('Ibaraki', 3),
('Tochigi', 3),
('Gunma', 3),
('Saitama', 3),
('Chiba', 3),
('Tokyo', 3),
('Kanagawa', 3),
('Niigata', 4),
('Toyama', 4),
('Ishikawa', 4),
('Fukui', 4),
('Yamanashi', 4),
('Nagano', 4),
('Gifu', 4),
('Shizuoka', 4),
('Aichi', 4),
('Mie', 5),
('Shiga', 5),
('Kyoto', 5),
('Osaka', 5),
('Hyogo', 5),
('Nara', 5),
('Wakayama', 5),
('Tottori', 6),
('Shimane', 6),
('Okayama', 6),
('Hiroshima', 6),
('Yamaguchi', 6),
('Tokushima', 7),
('Kagawa', 7),
('Ehime', 7),
('Kochi', 7),
('Fukuoka', 8),
('Saga', 8),
('Nagasaki', 8),
('Kumamoto', 8),
('Oita', 8),
('Miyazaki', 8),
('Kagoshima', 8),
('Okinawa', 8);

ALTER TABLE PRODUCT ADD FULLTEXT (Product_title,Product_description)
## PROCEDURE FOR USER

DELIMITER $$

CREATE PROCEDURE Insert_User_Information(
    IN p_User_ID VARCHAR(255),
    IN p_Phone_Number CHAR(10),
    IN p_Email VARCHAR(100),
    IN p_FName VARCHAR(50),
    IN p_LName VARCHAR(50),
    IN p_Date_of_birth DATE
)
BEGIN
    INSERT INTO USER (User_ID, Phone_Number, Email, FName, LName, Date_of_birth, IsSeller, Shop_name)
	VALUES (p_User_ID, p_Phone_Number, p_Email, p_FName, p_LName, p_Date_of_birth, FALSE, NULL);
END $$

DELIMITER ;

##CALL Insert_User_Information('user_id_value', '0798944343', 'email@example.com', 'FirstName', 'LastName', '2004-10-09');


#CALL Insert_User_Address('user_id_value','address 3');



##drop procedure if exists Get_User_Information
DELIMITER $$

CREATE PROCEDURE Get_User_Information(IN p_user_id VARCHAR(255))
BEGIN
    SELECT 
        u.*,
        COALESCE(SUM(c.Quantity), 0) AS Total_Quantity
    FROM 
        USER u
    LEFT JOIN 
        USER_CART c ON u.User_ID = c.User_ID
    WHERE 
        u.User_ID = p_user_id
    GROUP BY 
        u.User_ID;
END $$

DELIMITER ;
##call Get_User_Information('user_id_value');



## procedure update user information
DELIMITER $$

CREATE PROCEDURE Update_User_Information(
    IN p_User_ID VARCHAR(255),
    IN p_Phone_Number CHAR(10),
    IN p_Email VARCHAR(100),
    IN p_FName VARCHAR(50),
    IN p_LName VARCHAR(50),
    IN p_Date_of_birth DATE
)
BEGIN
    UPDATE USER
    SET Phone_Number = p_Phone_Number,
        Email = p_Email,
        FName = p_FName,
        LName = p_LName,
        Date_of_birth = p_Date_of_birth
    WHERE User_ID = p_User_ID;
END $$

DELIMITER ;

#CALL Update_User_Information('user_id_value', '0908916135', 'emailChange@example.com', 'FirstName', 'LastName', '2004-04-24');

## procedure insert product
drop procedure if exists Add_Product
DELIMITER $$

CREATE PROCEDURE Add_Product(
    IN p_Seller_ID VARCHAR(255),
    IN p_Product_Title VARCHAR(255),
    IN p_Product_Description VARCHAR(255),
    IN p_Category_ID INT,
    In p_region_id INT,
    IN p_province_id INT
)
BEGIN
    INSERT INTO PRODUCT (Seller_ID, Product_title, Product_description, Category_ID,region_id,province_id,totalLike)
    VALUES (p_Seller_ID, p_Product_Title, p_Product_Description, p_Category_ID,p_region_id,p_province_id,0);
END $$

DELIMITER ;

## procedure insert product option
DELIMITER $$

CREATE PROCEDURE Add_Product_Option(
    IN p_Product_ID INT,
    IN p_Option_Name VARCHAR(255),
    IN p_Option_Price DECIMAL(10,2),
    IN p_Quantity INT,
    IN p_free_ship_condition INT,
    IN p_Option_Number INT
)
BEGIN
    INSERT INTO PRODUCT_OPTION (Product_ID, Option_name, Option_price, Option_number, Quantity,FreeshipCondition, QuantityOfGoodsSold, IsValid)
    VALUES (p_Product_ID, p_Option_Name, p_Option_Price, p_Option_Number,p_Quantity,p_free_ship_condition,0, TRUE);
END $$

DELIMITER ;

## procedure insert product detail description
DELIMITER $$

CREATE PROCEDURE Add_Product_Detail_Description(
    IN p_Product_ID INT,
    IN p_Title TEXT,
    IN p_Content TEXT,
    IN p_Description_number INT
)
BEGIN
    INSERT INTO PRODUCT_DETAIL_DESCRIPTION (Product_ID, Title, Content, Description_number)
    VALUES (p_Product_ID, p_Title, p_Content, p_Description_number);
END $$

DELIMITER ;

## procedure insert product image

DELIMITER $$

CREATE PROCEDURE Add_Product_Image(
    IN p_Product_ID INT,
    IN p_Image_Url VARCHAR(255)
)
BEGIN
    INSERT INTO PRODUCT_IMAGE (Product_ID, Image_url)
    VALUES (p_Product_ID,p_Image_Url);
END $$

DELIMITER ;

##procedure for adding product to cart
DELIMITER $$

CREATE PROCEDURE Add_To_Cart(
    IN p_Product_ID INT,
    IN p_User_ID VARCHAR(255),
    IN p_Option_Number INT,
    IN p_Quantity INT
)
BEGIN
    -- Check if the item with the specific option is already in the cart
    IF EXISTS (
        SELECT 1
        FROM USER_CART
        WHERE Product_ID = p_Product_ID
        AND User_ID = p_User_ID
        AND Option_number = p_Option_Number
    ) THEN
        -- Update the quantity if the item exists
        UPDATE USER_CART
        SET Quantity = Quantity + p_Quantity
        WHERE Product_ID = p_Product_ID
        AND User_ID = p_User_ID
        AND Option_number = p_Option_Number;
    ELSE
        -- Insert new record if the item does not exist
        INSERT INTO USER_CART (Product_ID, User_ID, Option_number, Quantity)
        VALUES (p_Product_ID, p_User_ID, p_Option_Number, p_Quantity);
    END IF;
END $$

DELIMITER ;

## procedure for delete product out of cart
DELIMITER $$

CREATE PROCEDURE Remove_From_Cart(
    IN p_Product_ID INT,
    IN p_User_ID VARCHAR(255),
    IN p_Option_Number INT
)
BEGIN
    DELETE FROM USER_CART
    WHERE Product_ID = p_Product_ID
      AND User_ID = p_User_ID
      AND Option_number = p_Option_Number;
END $$

DELIMITER ;


##procedure for update value of quantity of product in cart
DELIMITER $$

CREATE PROCEDURE Update_Cart_Quantity(
    IN p_Product_ID INT,
    IN p_User_ID VARCHAR(255),
    IN p_Option_Number INT,
    IN p_Quantity INT
)
BEGIN
    -- Check if the quantity is more than 0, then update; otherwise, delete the entry
    IF p_Quantity > 0 THEN
        UPDATE USER_CART
        SET Quantity = p_Quantity
        WHERE Product_ID = p_Product_ID
          AND User_ID = p_User_ID
          AND Option_Number = p_Option_Number;
    ELSE
        DELETE FROM USER_CART
        WHERE Product_ID = p_Product_ID
          AND User_ID = p_User_ID
          AND Option_Number = p_Option_Number;
    END IF;
END $$

DELIMITER ;


DELIMITER $$

CREATE PROCEDURE Get_All_Products_For_User(IN p_user_id VARCHAR(255))
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        COALESCE(MIN(po.Option_price), 0) AS First_Option_Price,
        COALESCE(MIN(po.Option_name), '') AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.*,  -- This selects all columns from the USER table
        IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = p_user_id
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    GROUP BY p.Product_ID
     ORDER BY p.Product_ID DESC;
END $$

DELIMITER ;

DELIMITER $$

CREATE PROCEDURE Get_10_new_Products_For_User(IN p_user_id VARCHAR(255))
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        COALESCE(MIN(po.Option_price), 0) AS First_Option_Price,
        COALESCE(MIN(po.Option_name), '') AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.*,  -- This selects all columns from the USER table
        IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = p_user_id
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    GROUP BY p.Product_ID
     ORDER BY p.Product_ID DESC
     limit 10;
END $$

DELIMITER ;


DELIMITER $$
-- DEFINER=`admin`@`%`
CREATE PROCEDURE `Get_all_Products_For_User_With_Category`(
IN p_user_id VARCHAR(255), 
    IN p_category_ID int
)
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        COALESCE(MIN(po.Option_price), 0) AS First_Option_Price,
        COALESCE(MIN(po.Option_name), '') AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.*,  -- This selects all columns from the USER table
        IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked,
        COALESCE(vv.Vouchers, JSON_ARRAY()) AS Vouchers
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = p_user_id
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    LEFT JOIN (
        -- Subquery to aggregate vouchers by Seller_ID
        SELECT
            Seller_ID,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'Voucher_Name', v.voucher_name,
                    'Type', v.Type,
                    'Discount_Value', v.Discount_Value,
                    'End', v.End
                )
            ) AS Vouchers
        FROM SHOP_VOUCHER v
        GROUP BY Seller_ID
    ) vv ON u.User_ID = vv.Seller_ID 
    WHERE p.Category_ID = p_category_ID
    GROUP BY p.Product_ID
    LIMIT 10;
END

DELIMITER ;



DELIMITER $$
-- DEFINER=`admin`@`%`
CREATE PROCEDURE `Get_10_Products_For_User_With_Category`(
    IN p_user_id VARCHAR(255), 
    IN p_category_ID int
)
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        COALESCE(MIN(po.Option_price), 0) AS First_Option_Price,
        COALESCE(MIN(po.Option_name), '') AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.*,  -- This selects all columns from the USER table
        IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked,
        COALESCE(vv.Vouchers, JSON_ARRAY()) AS Vouchers
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = p_user_id
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    LEFT JOIN (
        -- Subquery to aggregate vouchers by Seller_ID
        SELECT
            Seller_ID,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'Voucher_Name', v.voucher_name,
                    'Type', v.Type,
                    'Discount_Value', v.Discount_Value,
                    'End', v.End
                )
            ) AS Vouchers
        FROM SHOP_VOUCHER v
        GROUP BY Seller_ID
    ) vv ON u.User_ID = vv.Seller_ID 
    WHERE p.Category_ID = p_category_ID
    GROUP BY p.Product_ID
    ORDER BY p.Product_ID DESC 
    LIMIT 10;
END

DELIMITER ;



DELIMITER $$

CREATE PROCEDURE Get_all_product_of_seller_with_vouchers(IN p_user_id VARCHAR(255), IN p_seller_id VARCHAR(255))
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        MIN(po.Option_price) AS First_Option_Price,
        MIN(po.Option_name) AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.*,  -- This selects all columns from the USER table
        IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked,
        COALESCE(vv.Vouchers, JSON_ARRAY()) AS Vouchers
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID AND po.IsValid = TRUE
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = p_user_id
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    LEFT JOIN (
        -- Subquery to aggregate vouchers by Product_ID
        SELECT
            Seller_ID,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'Voucher_Name', v.voucher_name,
                    'Type', v.Type,
                    'Discount_Value', v.Discount_Value,
                    'End', v.End
                )
            ) AS Vouchers
        FROM SHOP_VOUCHER v
        WHERE v.Seller_ID = p_seller_id  -- Assuming the voucher table has a Seller_ID column
        GROUP BY Seller_ID
    ) vv ON u.User_ID = vv.Seller_ID 
    WHERE p.Seller_ID = p_seller_id
    GROUP BY p.Product_ID
    ORDER BY p.Product_ID DESC;
END $$

DELIMITER ;


DELIMITER $$

CREATE PROCEDURE Get_all_product_of_region_with_vouchers(IN p_user_id VARCHAR(255), IN p_region_id int)
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        p.region_id,
        MIN(po.Option_price) AS First_Option_Price,
        MIN(po.Option_name) AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.*,  -- This selects all columns from the USER table
        IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked,
        COALESCE(vv.Vouchers, JSON_ARRAY()) AS Vouchers
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID AND po.IsValid = TRUE
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = p_user_id
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    LEFT JOIN (
        -- Subquery to aggregate vouchers by Seller_ID
        SELECT
            Seller_ID,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'Voucher_Name', v.voucher_name,
                    'Type', v.Type,
                    'Discount_Value', v.Discount_Value,
                    'End', v.End
                )
            ) AS Vouchers
        FROM SHOP_VOUCHER v
        GROUP BY v.Seller_ID
    ) vv ON p.Seller_ID = vv.Seller_ID 
    WHERE p.region_id = p_region_id
    GROUP BY p.Product_ID;
END $$

DELIMITER ;


DELIMITER $$

CREATE PROCEDURE Get_Cart(IN p_User_ID VARCHAR(255))
BEGIN
    SELECT 
        uc.User_ID,
        uc.Product_ID,
        uc.Quantity,
        uc.Option_number,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        po.Option_name,
        po.Option_price,
        po.IsValid,
        (SELECT Image_url FROM PRODUCT_IMAGE WHERE Product_ID = p.Product_ID LIMIT 1) as Image_url
    FROM USER_CART uc
    INNER JOIN PRODUCT p ON uc.Product_ID = p.Product_ID
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID AND uc.Option_number = po.Option_number
    WHERE uc.User_ID = p_User_ID;
END $$

DELIMITER ;



DELIMITER $$

CREATE PROCEDURE `TPM_EC`.`getOrderDetails`(
    IN p_Order_ID INT
)
BEGIN
    SELECT * FROM ORDER_ITEM WHERE Order_ID = p_Order_ID;
END $$

DELIMITER ;

## procedure for searching

DELIMITER $$

CREATE PROCEDURE searchProduct(IN p_product_name VARCHAR(255))
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        MIN(po.Option_price) AS First_Option_Price,
        MIN(pi.Image_url) AS First_Image
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID AND po.IsValid = TRUE
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    WHERE p.Product_title LIKE CONCAT('%', p_product_name, '%')
       OR p.Product_description LIKE CONCAT('%', p_product_name, '%')
    GROUP BY p.Product_ID;
END$$

DELIMITER ;

call searchProduct('apple');

## procedure get all product of shop



## procedure for create order
## moi them 8/5/2024
DELIMITER $$
-- DEFINER=`admin`@`%`
CREATE  PROCEDURE `createOrder`(
    IN Seller_ID VARCHAR(255),
    IN Customer_ID VARCHAR(255),
    IN Address VARCHAR(255),
    IN Shipping_company VARCHAR(255),
    IN Total_quantity INT,
    IN Order_date DATE
)
BEGIN
    INSERT INTO ORDER_TABLE (
        Seller_ID,
        Customer_ID,
        Address,
        Shipping_company,
        Total_quantity,
        Order_date,
        Status
    ) VALUES (
        Seller_ID,
        Customer_ID,
        Address,
        Shipping_company,
        Total_quantity,
        Order_date,
        'Waiting confirmation'
    );

    SELECT LAST_INSERT_ID() as Order_ID;  -- Return the ID of the inserted order
END$$

DELIMITER ;



DELIMITER $$

CREATE PROCEDURE createOrderDetails(
    IN p_Order_ID INT,
    IN p_Product_ID INT,
    IN p_Option_number INT,
    IN p_Quantity INT,
    IN p_Discount_percentage DECIMAL(10,2),
    IN p_Original_price DECIMAL(10,2)
)
BEGIN
    DECLARE v_Final_price DECIMAL(10,2);

    -- Calculate the final price
    SET v_Final_price = (1 - p_Discount_percentage / 100) * p_Original_price * p_Quantity;

    -- Insert the order item into ORDER_ITEM table
    INSERT INTO ORDER_ITEM (
        Order_ID,
        Product_ID,
        Option_number,
        Quantity,
        Discount_percentage,
        Original_price,
        Final_price
    ) VALUES (
        p_Order_ID,
        p_Product_ID,
        p_Option_number,
        p_Quantity,
        p_Discount_percentage,
        p_Original_price,
        v_Final_price
    );
    -- update quantity of product
    UPDATE PRODUCT_OPTION SET QuantityOfGoodsSold = QuantityOfGoodsSold + p_Quantity WHERE Product_ID = p_Product_ID AND Option_number = p_Option_number;
    UPDATE PRODUCT SET TotalOrder=TotalOrder+1 Where Product_ID=p_Product_ID;
END$$

DELIMITER ;

## TRIGGER after insert order item we update the total price in ORDER_TABLE
DELIMITER $$

CREATE TRIGGER AfterInsertOrderItem
AFTER INSERT ON ORDER_ITEM
FOR EACH ROW
BEGIN
    -- Update the total price in the ORDER_TABLE
    UPDATE ORDER_TABLE
    SET Total_price = COALESCE(Total_price, 0) + NEW.Final_price
    WHERE Order_ID = NEW.Order_ID;
END$$

DELIMITER ;

DELIMITER //
CREATE PROCEDURE Get_shipping_company_of_seller(IN p_sellerID VARCHAR(255))
BEGIN
    SELECT SC.Company_ID, SC.Company_name, SC.Price, SC.Note
    FROM SHIPPING_COMPANY AS SC
    INNER JOIN SHIPPING_COMPANY_OF_SELLER AS SCOS ON SC.Company_ID = SCOS.Company_ID
    WHERE SCOS.Seller_ID = p_sellerID;
END //
DELIMITER ;

DELIMITER //
CREATE PROCEDURE Get_payment_method_of_seller(IN p_sellerID VARCHAR(255))
BEGIN
    SELECT MT.Method_ID, MT.Method_name, MT.Note
    FROM PAYMENT_METHOD AS MT
    INNER JOIN PAYMENT_METHOD_OF_SELLER AS MTOS ON MT.Method_ID = MTOS.Method_ID
    WHERE MTOS.Seller_ID = p_sellerID;
END //

DELIMITER ;



DELIMITER $$

CREATE PROCEDURE Get_all_product_of_province_with_vouchers(IN p_user_id VARCHAR(255), IN p_province_id int)
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        p.province_id,
        MIN(po.Option_price) AS First_Option_Price,
        MIN(po.Option_name) AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.*,  -- This selects all columns from the USER table
        IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked,
        COALESCE(vv.Vouchers, JSON_ARRAY()) AS Vouchers
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID AND po.IsValid = TRUE
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = p_user_id
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    LEFT JOIN (
        -- Subquery to aggregate vouchers by Seller_ID
        SELECT
            Seller_ID,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'Voucher_Name', v.voucher_name,
                    'Type', v.Type,
                    'Discount_Value', v.Discount_Value,
                    'End', v.End
                )
            ) AS Vouchers
        FROM SHOP_VOUCHER v
        GROUP BY v.Seller_ID
    ) vv ON p.Seller_ID = vv.Seller_ID 
    WHERE p.province_id = p_province_id
    GROUP BY p.Product_ID;
END $$

DELIMITER ;

DELIMITER $$

CREATE PROCEDURE Get_all_product_of_seller(IN p_seller_id VARCHAR(255))
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        p.totalLike,
        p.region_id,
        p.province_id,
        MIN(po.Option_price) AS First_Option_Price,
        MIN(po.Option_name) AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.*  -- This selects all columns from the USER table
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID AND po.IsValid = TRUE
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    WHERE p.Seller_ID = p_seller_id
    GROUP BY p.Product_ID;
END $$

DELIMITER ;


use TPM_EC;
CREATE TABLE USER_REGISTER_BECOME_SELLER(
    User_ID varchar(255) PRIMARY KEY NOT NULL,
    Shop_name varchar(255) NOT NULL,
    Shop_address varchar(255) NOT NULL,
    Shop_image varchar(255),
    FOREIGN KEY (User_ID) REFERENCES USER(User_ID)
);

-- ===========================================
-- Missing Stored Procedures
-- ===========================================

DELIMITER $$

CREATE PROCEDURE Get_All_Liked_Products_For_User(IN p_user_id VARCHAR(255))
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        p.totalLike,
        MIN(po.Option_price) AS First_Option_Price,
        MIN(po.Option_name) AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.User_ID,
        u.Shop_name,
        u.Shop_image,
        u.FName,
        u.LName,
        TRUE AS isLiked
    FROM PRODUCT_LIKED pl
    INNER JOIN PRODUCT p ON pl.Product_ID = p.Product_ID
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID AND po.IsValid = TRUE
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    WHERE pl.User_ID = p_user_id
    GROUP BY p.Product_ID
    ORDER BY p.Product_ID DESC;
END $$

DELIMITER ;

DELIMITER $$

CREATE PROCEDURE Get_10_famous_product(IN p_user_id VARCHAR(255))
BEGIN
    SELECT 
        p.Product_ID,
        p.Seller_ID,
        p.Product_title,
        p.Product_description,
        p.Category_ID,
        p.totalLike,
        COALESCE(MIN(po.Option_price), 0) AS First_Option_Price,
        COALESCE(MIN(po.Option_name), '') AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        u.User_ID,
        u.Shop_name,
        u.Shop_image,
        u.FName,
        u.LName,
        IF(pl.Product_ID IS NULL, FALSE, TRUE) AS isLiked,
        COALESCE(vv.Vouchers, JSON_ARRAY()) AS Vouchers
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    LEFT JOIN PRODUCT_LIKED pl ON p.Product_ID = pl.Product_ID AND pl.User_ID = p_user_id
    LEFT JOIN USER u ON p.Seller_ID = u.User_ID
    LEFT JOIN (
        SELECT
            Seller_ID,
            JSON_ARRAYAGG(
                JSON_OBJECT(
                    'Voucher_Name', v.Voucher_Name,
                    'Type', v.Type,
                    'Discount_Value', v.Discount_Value,
                    'End', v.End
                )
            ) AS Vouchers
        FROM SHOP_VOUCHER v
        WHERE v.End >= CURDATE() OR v.End IS NULL
        GROUP BY Seller_ID
    ) vv ON u.User_ID = vv.Seller_ID
    GROUP BY p.Product_ID
    ORDER BY p.totalLike DESC, p.Product_ID DESC
    LIMIT 10;
END $$

DELIMITER ;

DELIMITER $$

CREATE PROCEDURE Get_Seller_Information(IN p_user_id VARCHAR(255))
BEGIN
    SELECT 
        u.User_ID,
        u.Phone_Number,
        u.FName,
        u.LName,
        u.Date_of_birth,
        u.Email,
        u.IsSeller,
        u.Shop_name,
        u.Shop_image,
        u.Shop_address,
        (SELECT COUNT(*) FROM PRODUCT WHERE Seller_ID = p_user_id) AS Total_Products,
        (SELECT COALESCE(SUM(oi.Quantity), 0) 
         FROM ORDER_ITEM oi 
         INNER JOIN ORDER_TABLE ot ON oi.Order_ID = ot.Order_ID 
         WHERE ot.Seller_ID = p_user_id AND ot.Status = 'Complete') AS Total_Sold,
        (SELECT COUNT(*) FROM ORDER_TABLE WHERE Seller_ID = p_user_id) AS Total_Orders
    FROM USER u
    WHERE u.User_ID = p_user_id;
END $$

DELIMITER ;

DELIMITER $$

CREATE PROCEDURE GetTopProductsBySeller(IN p_seller_id VARCHAR(255))
BEGIN
    SELECT 
        p.Product_ID,
        p.Product_title,
        p.Product_description,
        p.totalLike,
        p.TotalOrder,
        COALESCE(MIN(po.Option_price), 0) AS First_Option_Price,
        COALESCE(MIN(po.Option_name), '') AS First_Option_Name,
        MIN(pi.Image_url) AS First_Image,
        COALESCE(SUM(po.QuantityOfGoodsSold), 0) AS Total_Sold
    FROM PRODUCT p
    LEFT JOIN PRODUCT_OPTION po ON p.Product_ID = po.Product_ID
    LEFT JOIN PRODUCT_IMAGE pi ON p.Product_ID = pi.Product_ID
    WHERE p.Seller_ID = p_seller_id
    GROUP BY p.Product_ID
    ORDER BY Total_Sold DESC, p.totalLike DESC
    LIMIT 10;
END $$

DELIMITER ;