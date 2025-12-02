Municipality Management System API Documentation
Overview

________________________________________
Table of Contents
1.	Authentication
2.	Citizens
3.	Employees
4.	Requests
5.	Payments
6.	Complaints
7.	Feedback
8.	Files
9.	Announcements
10.	Notifications
11.	Public/Homepage
12.	Data Models
________________________________________
Authentication
All endpoints marked with 🔒 require authentication via JWT Bearer token in the Authorization header:
Authorization: Bearer <your_token>
Register New User
POST /api/auth/register
Register a new citizen user.
Request Body:
{
  "email": "citizen@example.com",
  "password": "SecurePass123",
  "national_id": "12345678",
  "first_name": "John",
  "middle_name": "Michael",
  "last_name": "Doe",
  "date_of_birth": "1990-01-15",
  "father_name": "Robert Doe",
  "mother_name": "Jane Doe",
  "phone": "+961 70 123456",
  "address": "Beirut, Lebanon",
  "marital_status": "Single"
}
Validation Rules:
•	Email: Valid email format
•	Password: Minimum 8 characters, maximum 50
•	National ID: 5-50 characters, must be unique
•	First/Last Name: 2-100 characters
•	Date of Birth: YYYY-MM-DD format
Response: 201 Created
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user_id": 1,
  "email": "citizen@example.com",
  "role": "citizen"
}
________________________________________
Login
POST /api/auth/login
Authenticate a user and receive an access token.
Request Body:
{
  "email": "citizen@example.com",
  "password": "SecurePass123"
}
Response: 200 OK
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user_id": 1,
  "email": "citizen@example.com",
  "role": "citizen"
}
________________________________________
Get Current User Info 🔒
GET /api/auth/me
Get information about the currently authenticated user.
Response: 200 OK
{
  "user_id": 1,
  "email": "citizen@example.com",
  "role": "citizen",
  "profile": {
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+961 70 123456"
  }
}
________________________________________
Logout 🔒
POST /api/auth/logout
Logout the current user (client should delete the token).
Response: 200 OK
________________________________________
Test Auth
GET /api/auth/test
Test endpoint to verify auth router is working.
Response: 200 OK
________________________________________
Citizens
Get My Profile 🔒
GET /api/citizens/me
Get current citizen's full profile information including account info.
Response: 200 OK
________________________________________
Update My Profile 🔒
PUT /api/citizens/me
Update current citizen's profile. Allows updating: phone, address, marital_status.
Query Parameters:
•	phone (optional): Phone number
•	address (optional): Address
•	marital_status (optional): Marital status
Response: 200 OK
________________________________________
Get Dashboard Statistics 🔒
GET /api/citizens/dashboard/stats
Get citizen dashboard statistics.
Returns:
•	Total requests (by status)
•	Total payments
•	Total complaints
•	Unread notifications count
Response: 200 OK
________________________________________
Get Recent Activity 🔒
GET /api/citizens/dashboard/recent-activity
Get recent activity for citizen dashboard including recent requests, payments, complaints, and notifications.
Query Parameters:
•	limit (optional, default: 10): Maximum number of items
Response: 200 OK
________________________________________
Change Password 🔒
PUT /api/citizens/change-password
Change user password. Requires current password for verification.
Query Parameters:
•	current_password (required): Current password
•	new_password (required): New password
Response: 200 OK
________________________________________
Deactivate Account 🔒
DELETE /api/citizens/deactivate-account
Deactivate user account (soft delete - account can be reactivated by admin).
Query Parameters:
•	password (required): Password for confirmation
•	reason (optional): Reason for deactivation
Response: 200 OK
________________________________________
Employees
Register Employee
POST /api/employees/register
Register a new employee (Admin only in production). The citizen with the given national_id must already be registered.
Request Body:
{
  "email": "employee@municipality.com",
  "password": "SecurePass123",
  "national_id": "12345678",
  "phone": "+961 70 987654",
  "position": "Document Processing Officer",
  "employment_type": "Full-Time",
  "access_clearance": "Employee",
  "department_id": 1,
  "start_date": "2024-01-01",
  "salary": 2000.0
}
Employment Types:
•	Full-Time
•	Part-Time
•	Contract
•	Intern
Access Clearance Levels:
•	Employee
•	Manager
•	Administrator
Response: 201 Created
________________________________________
Get My Employee Profile 🔒
GET /api/employees/me
Get current employee's profile information.
Response: 200 OK
________________________________________
Get All Employees 🔒
GET /api/employees/all
Get all employees (Managers/Admins only).
Query Parameters:
•	skip (default: 0): Pagination offset
•	limit (default: 100, max: 100): Number of results
Response: 200 OK
________________________________________
Get Employee By ID 🔒
GET /api/employees/{employee_id}
Get employee details by ID (Employees only).
Response: 200 OK
________________________________________
Update Employee 🔒
PUT /api/employees/{employee_id}
Update employee information (Admins only).
Request Body:
{
  "position": "Senior Officer",
  "employment_type": "Full-Time",
  "access_clearance": "Manager",
  "department_id": 2,
  "salary": 2500.0,
  "end_date": "2025-12-31"
}
Response: 200 OK
________________________________________
Deactivate Employee 🔒
DELETE /api/employees/{employee_id}
Deactivate an employee account (Admins only).
Response: 200 OK
________________________________________
Get Employee Tasks 🔒
GET /api/employees/{employee_id}/tasks
Get all tasks (requests) assigned to an employee. Employees can only view their own tasks unless they are managers.
Response: 200 OK
________________________________________
Department Management
Create Department
POST /api/employees/departments
Create a new department (Admins only).
Request Body:
{
  "name": "Document Services",
  "extension": "101",
  "email": "documents@municipality.com"
}
Response: 201 Created
________________________________________
Get All Departments
GET /api/employees/departments/all
Get all departments (Public endpoint for registration).
Response: 200 OK
________________________________________
Get Department
GET /api/employees/departments/{department_id}
Get department by ID.
Response: 200 OK
________________________________________
Update Department 🔒
PUT /api/employees/departments/{department_id}
Update department information (Admins only).
Response: 200 OK
________________________________________
Delete Department 🔒
DELETE /api/employees/departments/{department_id}
Delete a department (Admins only, only if no employees).
Response: 200 OK
________________________________________
Requests
Create Request 🔒
POST /api/requests/
Create a new document request (Citizens only).
Request Body:
{
  "request_type": "Building Permit",
  "description": "Request for building permit for residential property at Beirut"
}
Request Types:
•	Building Permit
•	Business License
•	Birth Certificate
•	Marriage Certificate
•	Residency Certificate
•	Tax Clearance
•	Land Registry
•	Other
Response: 201 Created
________________________________________
Get My Requests 🔒
GET /api/requests/my-requests
Get all requests for the current citizen.
Response: 200 OK
________________________________________
Get Request Details 🔒
GET /api/requests/{request_id}
Get detailed information about a specific request. Citizens can only view their own requests, employees can view all requests.
Response: 200 OK
________________________________________
Delete Request 🔒
DELETE /api/requests/{request_id}
Delete a request (only if status is SUBMITTED). Citizens can only delete their own requests that haven't been processed yet.
Response: 200 OK
________________________________________
Get All Requests 🔒
GET /api/requests/all/requests
Get all requests in the system (Employees only).
Query Parameters:
•	status_filter (optional): Filter by status
•	skip (default: 0): Pagination offset
•	limit (default: 100, max: 100): Number of results
Request Statuses:
•	SUBMITTED
•	UNDER_REVIEW
•	APPROVED
•	REJECTED
•	PAID
•	COMPLETED
Response: 200 OK
________________________________________
Assign Request 🔒
PUT /api/requests/{request_id}/assign/{employee_id}
Assign a request to an employee (Managers only). Changes status to UNDER_REVIEW.
Response: 200 OK
________________________________________
Update Request Status 🔒
PUT /api/requests/{request_id}/status
Update request status (Employees only).
Query Parameters:
•	new_status (required): New status for the request
•	rejection_reason (optional): Required if status is REJECTED
Response: 200 OK
________________________________________
Payments
Create Payment 🔒
POST /api/payments/
Process a payment for an approved request (Citizens only). Maximum 3 payment attempts allowed per request.
Request Body:
{
  "request_id": 1,
  "payment_method": "Credit Card",
  "card_number": "4532015112830366",
  "card_holder": "John Doe",
  "cvv": "123",
  "expiry_date": "12/25"
}
Payment Methods:
•	Credit Card
•	Debit Card
•	Bank Transfer
•	Cash
•	E-Wallet
Validation:
•	Card Number: 16 digits
•	CVV: 3-4 digits
•	Expiry Date: MM/YY format
Response: 201 Created
________________________________________
Get My Payments 🔒
GET /api/payments/my-payments
Get payment history for the current citizen.
Response: 200 OK
________________________________________
Get Payment Details 🔒
GET /api/payments/{payment_id}
Get details of a specific payment. Citizens can only view their own payments, employees can view all payments.
Response: 200 OK
________________________________________
Get Payment Receipt 🔒
GET /api/payments/{payment_id}/receipt
Get payment receipt (Citizens only, for completed payments). Returns a detailed receipt that can be printed or downloaded.
Response: 200 OK
________________________________________
Get Payment for Request 🔒
GET /api/payments/request/{request_id}/payment
Check if a payment exists for a specific request. Returns payment details if exists, otherwise null.
Response: 200 OK
________________________________________
Get All Payments 🔒
GET /api/payments/all/payments
Get all payments in the system (Employees only).
Query Parameters:
•	status_filter (optional): Filter by status (PENDING, COMPLETED, FAILED)
•	skip (default: 0): Pagination offset
•	limit (default: 100, max: 100): Number of results
Response: 200 OK
________________________________________
Get Fee Structure
GET /api/payments/fees/structure
Get the fee structure for all document types (Public endpoint). Returns a dictionary of document types and their fees.
Response: 200 OK
________________________________________
Complaints
Create Complaint 🔒
POST /api/complaints/
Submit a new complaint (Citizens only).
Request Body:
{
  "category": "Road Damage",
  "title": "Large pothole on Main Street",
  "description": "There is a large pothole on Main Street near the market that is causing traffic issues and vehicle damage.",
  "location": "Main Street, near Central Market, Beirut"
}
Complaint Categories:
•	Infrastructure
•	Sanitation
•	Water Supply
•	Electricity
•	Road Damage
•	Garbage Collection
•	Noise Pollution
•	Illegal Construction
•	Other
Validation:
•	Title: 5-255 characters
•	Description: 10-2000 characters
•	Location: Max 500 characters (optional)
Response: 201 Created
________________________________________
Get My Complaints 🔒
GET /api/complaints/my-complaints
Get all complaints submitted by current citizen.
Response: 200 OK
________________________________________
Get Complaint Details 🔒
GET /api/complaints/{complaint_id}
Get detailed information about a specific complaint.
Response: 200 OK
________________________________________
Delete Complaint 🔒
DELETE /api/complaints/{complaint_id}
Delete a complaint (only if SUBMITTED status).
Response: 200 OK
________________________________________
Get All Complaints 🔒
GET /api/complaints/all/complaints
Get all complaints (Employees only).
Query Parameters:
•	status_filter (optional): Filter by status
•	category_filter (optional): Filter by category
•	skip (default: 0): Pagination offset
•	limit (default: 100, max: 100): Number of results
Complaint Statuses:
•	SUBMITTED
•	UNDER_REVIEW
•	IN_PROGRESS
•	RESOLVED
•	CLOSED
•	REJECTED
Response: 200 OK
________________________________________
Assign Complaint 🔒
PUT /api/complaints/{complaint_id}/assign/{employee_id}
Assign complaint to an employee (Managers only).
Response: 200 OK
________________________________________
Update Complaint Status 🔒
PUT /api/complaints/{complaint_id}/status
Update complaint status (Employees only).
Request Body:
{
  "status": "IN_PROGRESS",
  "resolution_notes": "Team assigned to fix the issue"
}
Response: 200 OK
________________________________________
Add Complaint Response 🔒
POST /api/complaints/{complaint_id}/respond
Add a response to a complaint (Employees only).
Request Body:
{
  "message": "We have received your complaint and assigned a team to inspect the site. We will update you within 48 hours."
}
Validation:
•	Message: 5-1000 characters
Response: 200 OK
________________________________________
Feedback
Create Feedback 🔒
POST /api/feedbacks/
Submit feedback/rating (Citizens only).
Request Body:
{
  "request_id": 1,
  "rating": 5,
  "comment": "Excellent service! The document was processed quickly and the staff were very helpful."
}
Validation:
•	Rating: 1-5 stars (required)
•	Comment: Max 1000 characters (optional)
•	Request ID: Optional link to specific request
Response: 201 Created
________________________________________
Get My Feedbacks 🔒
GET /api/feedbacks/my-feedbacks
Get all feedbacks submitted by current citizen.
Response: 200 OK
________________________________________
Get All Feedbacks 🔒
GET /api/feedbacks/all/feedbacks
Get all feedbacks (Employees only).
Query Parameters:
•	skip (default: 0): Pagination offset
•	limit (default: 100, max: 100): Number of results
Response: 200 OK
________________________________________
Get Feedback Statistics 🔒
GET /api/feedbacks/statistics
Get feedback statistics and analytics (Employees only).
Returns:
•	Total number of feedbacks
•	Average rating
•	Rating distribution (1-5 stars)
•	Recent feedbacks
Response: 200 OK
________________________________________
Files
Upload Request File 🔒
POST /api/files/requests/{request_id}/upload
Upload a file attachment to a request (Citizens only).
Request: multipart/form-data
•	file: File to upload
Allowed File Types: PDF, JPG, JPEG, PNG, GIF, DOC, DOCX, TXT
Maximum File Size: 10 MB
Response: 200 OK
________________________________________
Get Request Files 🔒
GET /api/files/requests/{request_id}/files
Get all file attachments for a request.
Response: 200 OK
________________________________________
Upload Complaint File 🔒
POST /api/files/complaints/{complaint_id}/upload
Upload a file/photo to a complaint (Citizens only).
Request: multipart/form-data
•	file: File to upload
Allowed File Types: PDF, JPG, JPEG, PNG, GIF, DOC, DOCX, TXT
Maximum File Size: 10 MB
Response: 200 OK
________________________________________
Get Complaint Files 🔒
GET /api/files/complaints/{complaint_id}/files
Get all file attachments for a complaint.
Response: 200 OK
________________________________________
Get File Metadata 🔒
GET /api/files/{file_id}
Get file metadata by ID.
Response: 200 OK
________________________________________
Delete File 🔒
DELETE /api/files/{file_id}
Delete a file (only the uploader can delete).
Response: 200 OK
________________________________________
Download File 🔒
GET /api/files/{file_id}/download
Download a file by ID.
Response: 200 OK (File download)
________________________________________
Announcements
Get Active Announcements
GET /api/announcements/active
Get all active announcements (Public endpoint).
Query Parameters:
•	category (optional): Filter by category
•	skip (default: 0): Pagination offset
•	limit (default: 50, max: 100): Number of results
Announcement Categories:
•	News
•	Event
•	Emergency
•	Maintenance
•	Tender
•	General
Response: 200 OK
________________________________________
Get Upcoming Events
GET /api/announcements/events/upcoming
Get upcoming events within specified days (Public endpoint).
Query Parameters:
•	days (default: 7, max: 30): Number of days ahead to look
Response: 200 OK
________________________________________
Get Announcement Details
GET /api/announcements/{announcement_id}
Get announcement details by ID (Public endpoint).
Response: 200 OK
________________________________________
Create Announcement 🔒
POST /api/announcements/
Create a new announcement (Employees only).
Request Body:
{
  "title": "Road Maintenance Schedule",
  "content": "Main Street will be closed for maintenance from 8 AM to 6 PM on Friday.",
  "category": "Maintenance",
  "priority": "HIGH",
  "expiry_date": "2024-12-31T23:59:59"
}
Priority Levels:
•	LOW
•	MEDIUM
•	HIGH
•	URGENT
Validation:
•	Title: 5-255 characters
•	Content: 10-5000 characters
•	Expiry Date: Optional
•	Event Date: Optional (for events)
•	Event Location: Max 500 characters (for events)
Response: 201 Created
________________________________________
Update Announcement 🔒
PUT /api/announcements/{announcement_id}
Update an announcement (Employees only).
Response: 200 OK
________________________________________
Delete Announcement 🔒
DELETE /api/announcements/{announcement_id}
Delete/deactivate an announcement (Employees only).
Response: 200 OK
________________________________________
Notifications
Get My Notifications 🔒
GET /api/notifications/my-notifications
Get all notifications for current user.
Query Parameters:
•	unread_only (default: false): If true, returns only unread notifications
Response: 200 OK
________________________________________
Get Notification Stats 🔒
GET /api/notifications/stats
Get notification statistics (total, unread, read count).
Response: 200 OK
________________________________________
Mark Notification as Read 🔒
PUT /api/notifications/{notification_id}/read
Mark a notification as read.
Response: 200 OK
________________________________________
Mark All Notifications as Read 🔒
PUT /api/notifications/mark-all-read
Mark all notifications as read for current user.
Response: 200 OK
________________________________________
Delete Notification 🔒
DELETE /api/notifications/{notification_id}
Delete a notification.
Response: 200 OK
________________________________________
Send Notification 🔒
POST /api/notifications/send
Send a notification to a citizen (Employees only).
Request Body:
{
  "citizen_id": 1,
  "title": "Request Approved",
  "message": "Your building permit request has been approved.",
  "notification_type": "REQUEST_UPDATE",
  "request_id": 1
}
Response: 201 Created
________________________________________
Public/Homepage
Get Homepage Data
GET /api/public/homepage
Get all data for the main homepage/landing page.
Returns:
•	Latest news (last 7 days)
•	Upcoming events (next 7 days)
•	Urgent announcements
•	Emergency notices
•	Recent tenders
Response: 200 OK
________________________________________
Get News
GET /api/public/news
Get latest news articles.
Query Parameters:
•	days (default: 7, max: 30): How many days back to fetch news
•	limit (default: 10, max: 50): Maximum number of news items
Response: 200 OK
________________________________________
Get Events
GET /api/public/events
Get municipal events.
Query Parameters:
•	upcoming_only (default: true): If true, only returns future events
•	limit (default: 10, max: 50): Maximum number of events
Response: 200 OK
________________________________________
Get Tenders
GET /api/public/tenders
Get tender announcements.
Query Parameters:
•	active_only (default: true): If true, only returns active tenders
•	limit (default: 10, max: 50): Maximum number of tenders
Response: 200 OK
________________________________________
Get Emergency Notices
GET /api/public/emergencies
Get emergency and urgent notices.
Query Parameters:
•	limit (default: 5, max: 20): Maximum number of notices
Response: 200 OK
________________________________________
Get Public Statistics
GET /api/public/statistics
Get public statistics for the municipality. Returns counts of active announcements by category.
Response: 200 OK
________________________________________
Data Models
User Registration
{
  email: string (email format)
  password: string (8-50 characters)
  national_id: string (5-50 characters, unique)
  first_name: string (2-100 characters)
  middle_name?: string (max 100 characters)
  last_name: string (2-100 characters)
  date_of_birth: date (YYYY-MM-DD)
  father_name?: string (max 100 characters)
  mother_name?: string (max 100 characters)
  phone?: string
  address?: string (max 255 characters)
  marital_status?: string (max 50 characters)
}
Employee Registration
{
  email: string (email format)
  password: string (8-50 characters)
  national_id: string (5-50 characters)
  phone?: string
  position: string (2-100 characters)
  employment_type: "Full-Time" | "Part-Time" | "Contract" | "Intern"
  access_clearance: "Employee" | "Manager" | "Administrator"
  department_id: number
  start_date: date (YYYY-MM-DD)
  salary: number (> 0)
}
Request
{
  request_type: "Building Permit" | "Business License" | "Birth Certificate" | 
                "Marriage Certificate" | "Residency Certificate" | "Tax Clearance" | 
                "Land Registry" | "Other"
  description?: string (max 1000 characters)
  status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "PAID" | "COMPLETED"
}
Complaint
{
  category: "Infrastructure" | "Sanitation" | "Water Supply" | "Electricity" | 
            "Road Damage" | "Garbage Collection" | "Noise Pollution" | 
            "Illegal Construction" | "Other"
  title: string (5-255 characters)
  description: string (10-2000 characters)
  location?: string (max 500 characters)
  status: "SUBMITTED" | "UNDER_REVIEW" | "IN_PROGRESS" | "RESOLVED" | "CLOSED" | "REJECTED"
}
Payment
{
  request_id: number
  payment_method: "Credit Card" | "Debit Card" | "Bank Transfer" | "Cash" | "E-Wallet"
  card_number?: string (16 digits)
  card_holder?: string
  cvv?: string (3-4 digits)
  expiry_date?: string (MM/YY)
  status: "PENDING" | "COMPLETED" | "FAILED"
}
Feedback
{
  request_id?: number
  rating: number (1-5)
  comment?: string (max 1000 characters)
}
Announcement
{
  title: string (5-255 characters)
  content: string (10-5000 characters)
  category: "News" | "Event" | "Emergency" | "Maintenance" | "Tender" | "General"
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  expiry_date?: datetime
  event_date?: datetime
  event_location?: string (max 500 characters)
}
Notification
{
  citizen_id: number
  title: string (3-255 characters)
  message: string (5-1000 characters)
  notification_type: string
  is_read: boolean
  request_id?: number
  complaint_id?: number
  announcement_id?: number
}
________________________________________
Error Responses
All endpoints may return the following error responses:
400 Bad Request
{
  "detail": "Invalid request data"
}
401 Unauthorized
{
  "detail": "Not authenticated"
}
403 Forbidden
{
  "detail": "Not enough permissions"
}
404 Not Found
{
  "detail": "Resource not found"
}
422 Validation Error
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
500 Internal Server Error
{
  "detail": "Internal server error"
}
________________________________________
Rate Limiting
Consider implementing rate limiting for production:
•	Authentication endpoints: 5 requests per minute
•	File uploads: 10 requests per minute
•	Other endpoints: 100 requests per minute
________________________________________
Security Best Practices
1.	Always use HTTPS in production
2.	Store passwords securely using bcrypt or similar
3.	Validate JWT tokens on every protected endpoint
4.	Sanitize file uploads to prevent malicious files
5.	Implement CORS properly for your frontend domain
6.	Use environment variables for sensitive configuration
7.	Log security events (failed logins, unauthorized access attempts)
8.	Implement request throttling to prevent abuse
________________________________________
Support
For API support and questions, contact the municipality IT department.
Last Updated: December 2024

