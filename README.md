# CampusMart — XAMPP Setup Guide

## Requirements
- XAMPP (Apache + MySQL/MariaDB + PHP 7.4+)

---

## Setup Steps

### 1. Copy the folder
Place the entire `campusmart` folder inside your XAMPP `htdocs` directory:
```
C:\xampp\htdocs\campusmart\
```

### 2. Start XAMPP
Open XAMPP Control Panel and start:
- **Apache**
- **MySQL**

### 3. Create the database
Open your browser and go to:
```
http://localhost/phpmyadmin
```
- Click **Import** in the top menu
- Choose the file `campusmart/database.sql`
- Click **Go**

That's it — the database and sample products are created automatically.

### 4. Open the site
Visit:
```
http://localhost/campusmart/
```

---

## Login
- Enter any name you like
- Access code: **admin123**

---

## File Structure
```
campusmart/
├── index.html          ← Main HTML (unchanged design)
├── style.css           ← All styles (unchanged)
├── script.js           ← Frontend JS (now calls PHP APIs)
├── database.sql        ← Run once in phpMyAdmin to set up DB
├── README.md           ← This file
└── api/
    ├── config.php      ← DB connection settings
    ├── login.php       ← POST /api/login.php
    ├── products.php    ← GET/POST/DELETE /api/products.php
    └── wishlist.php    ← GET/POST /api/wishlist.php
```

---

## Changing the DB password
If your MySQL has a password, open `api/config.php` and update:
```php
define('DB_PASS', 'your_password_here');
```
