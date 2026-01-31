# Orufy Product Dashboard

This is a full-stack web application built with React, Node.js, Express, and MongoDB Atlas. It allows users to manage a product catalog, including adding, editing, deleting, and publishing/unpublishing products. The project was built as part of the Orufy Full Stack Developer assignment.

--------------------------------------------------------

## Features

* Create, update, delete product entries
* View products under Published and Unpublished tabs
* Display product details like image, brand, type, MRP, selling price, and stock
* Responsive UI with search, modal forms, and clean design

--------------------------------------------------------

## Technologies Used

* React.js (Frontend)
* Node.js + Express.js (Backend)
* MongoDB Atlas (Database)
* Tailwind CSS (Styling)
* Lucide React Icons

--------------------------------------------------------

## Project Structure

```
client/    -> React frontend
server/    -> Node.js + Express backend
```

-------------------------------------------------------------------------------------------------------------

## How to Run This Project

### 1. Clone the Repository

```bash

git clone https://github.com/yourusername/orufy-dashboard.git
cd orufy-dashboard

```

-------------------------------------------------------------------------------------------------------------

### 2. Install Dependencies

#### Frontend:


cd client
npm install


#### Backend:


cd server
npm install


-------------------------------------------------------------------------------------------------------------


# 3. Set Environment Variables

In the `server` folder, create a `.env` file with the following:


PORT=5000
MONGODB_URI=your_mongodb_connection_string


If you're using this project, make sure to add your own MongoDB Atlas URI in the `.env` file inside the `server` folder.

In the `client` folder, create a `.env` file with:

```
REACT_APP_API=http://localhost:5000/api
```


-------------------------------------------------------------------------------------------------------------


# Running the Project Locally

## Start the backend:


cd server   // important
npm start


## Start the frontend:


cd client   // important
npm start

App will be available at: `http://localhost:3000`

--------------------------------------------------------

## Notes

* Make sure MongoDB Atlas IP access and credentials are correctly configured.
* All product CRUD APIs are under `/api/products`.
* UI is responsive and works across devices.



-------------------------------------------------------------------------------------------------------------


THANK YOU....


