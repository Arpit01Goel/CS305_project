
# High-Level Design and Architectural Model

**Project:** Logistics Delivery Workflow Portal

**Lab:** 03 - High-Level Design & Architecture

## 1. Architectural Analysis

The following architectural drivers were extracted from the Software Requirements Specification (SRS) to guide the system design:

1. **Zero-Maintenance & Strict Budget:** The system must be built within a 7-12 lakh budget and requires minimal to zero maintenance due to the absence of an internal IT team.
2. **Mobile Field Operations:** Truck drivers require an intuitive, mobile-friendly web interface (Android compatible) with large buttons to share live locations and upload Proof of Delivery (POD) photos.
3. **Strict Role Segregation:** The system must enforce Role-Based Access Control (RBAC) across six distinct user classes: Operations, Warehouse, Dispatchers, Drivers, Finance, and the Owner.
4. **Data Isolation & Auditability:** The system requires real-time automated backups, logging of all actions (Audit Trail), and specific data retention rules (7 years for financial summaries, 1 year for operational data).
5. **Moderate Performance Load:** The system must support 100 concurrent users and process approximately 1,500 deliveries per month with a 300ms response time.

## 2. Architectural Style Selection

**Selected Style:** Modular Monolithic Architecture (Client-Server model).
**Deployment Assumption:** Fully Managed Cloud Platform-as-a-Service (PaaS).

A microservices architecture was rejected because it requires dedicated IT personnel to manage multiple databases and infrastructure, which violates the strict constraint of having no internal IT team. A modular monolith provides the necessary Separation of Concerns for RBAC while remaining cost-effective to build (fitting the 7-12 lakh budget) and easy to deploy on a managed cloud service. A responsive web application ensures compatibility across all devices, including the drivers' Android phones, eliminating the need to maintain separate native mobile apps.

## 3. High-Level System Decomposition

The monolith is divided into five logical modules to separate responsibilities:

1. **IAM & Audit Module:** Handles user authentication, enforces RBAC, and silently records the Audit Trail for every system action.
2. **Order Processing Module:** Used by Operations and Warehouse teams to create orders, manage waitlists, and update processing statuses.
3. **Dispatch & Tracking Module:** Pairs orders with truck drivers and receives live GPS coordinates from the drivers' devices.
4. **POD Storage Module:** Handles the secure upload, storage, and retrieval of signed delivery slip photos.
5. **Reporting & PDF Generator Module:** Compiles operational data to generate the summary PDF for the Finance agent and high-level reports for the Owner.

## 4. UML Design Artifacts

### 4.1 System Context Diagram

This diagram shows the system boundary and the external actors interacting with it.

**PlantUML Code:**

```plantuml
@startuml
!theme plain
left to right direction
actor "Operations Team" as Ops
actor "Warehouse Supervisor" as Warehouse
actor "Dispatcher" as Dispatch
actor "Truck Driver" as Driver
actor "Finance Agent" as Finance
actor "Owner" as Owner

rectangle "Delivery Workflow Portal" as System {
}

Ops --> System : Initiate/Edit Orders
Warehouse --> System : Accept/Waitlist Orders
Dispatch --> System : Assign Drivers
Driver --> System : Send Location & Upload POD
System --> Finance : Provide Summary PDFs
System --> Owner : Provide Business Reports
@enduml

```

![alt text](image.png)

### 4.2 High-Level Component Diagram

This diagram shows the major internal modules and database dependencies.

**PlantUML Code:**

```plantuml
@startuml
!theme plain
node "Client Interface" {
  [Responsive Web App (Mobile/Desktop)] as UI
}

node "Managed Cloud Server (Monolith)" {
  [IAM & Audit Module] as IAM
  [Order Processing Module] as Order
  [Dispatch & Tracking Module] as Dispatch
  [POD Storage Module] as POD
  [Reporting & PDF Generator] as Report
}

database "Relational DB\n(Users, Orders, Logs)" as RDB
database "Blob Storage\n(POD Photos, PDFs)" as Blob

UI --> IAM : Authenticate/Authorize
UI --> Order : Manage Orders
UI --> Dispatch : Location Pings
UI --> POD : Upload Photos
UI --> Report : Request PDFs

IAM --> RDB : Read/Write Logs
Order --> RDB : Update Status
Dispatch --> RDB : Update Tracking
POD --> Blob : Store Images
Report --> Blob : Store/Retrieve PDFs
Report --> RDB : Query Order Data
@enduml

```
![alt text](image-1.png)

### 4.3 Key Use-Case Realization: Driver Completing Delivery

This sequence diagram shows the interaction between components when a driver uploads a POD.

**PlantUML Code:**

```plantuml
@startuml
!theme plain
actor "Truck Driver" as Driver
participant "Web App (Mobile)" as UI
participant "POD Storage Module" as POD
participant "Order Processing Module" as Order
participant "IAM & Audit Module" as Audit
database "Database / Storage" as DB

Driver -> UI: Click "Mark Placed Order"
Driver -> UI: Upload POD Photo
UI -> POD: sendPhotoData(driverID, orderID, image)
POD -> DB: saveImageToBlob(image)
POD --> UI: photoSaved_Success
UI -> Order: updateOrderStatus(orderID, "Delivered")
Order -> DB: updateRecord(orderID)
Order --> UI: statusUpdated_Success
UI -> Audit: logAction(driverID, "Delivery Completed", timestamp)
Audit -> DB: writeAuditTrail()
UI -> Driver: Display "Delivery Successful"
@enduml

```
![alt text](image-2.png)
## 5. Design Rationale

The chosen Modular Monolith on a Managed Cloud PaaS directly addresses the system's core constraints.

*  **Non-Functional Requirements:** The 300ms response time requirement is met by keeping all modules within a single server instance, eliminating network latency between microservices. High availability (max 5-10 min downtime) and automated real-time backups are delegated to the Cloud provider, fulfilling the requirement without needing an internal IT team.


* **Trade-offs:** We traded the extreme scalability of microservices for simplicity and lower costs. Since the system only needs to support 100 concurrent users and ~1500 deliveries a month, horizontal scaling is not an immediate requirement.


* **Assumptions:** We assume the cloud provider's built-in backup tools satisfy the "automated backup in real-time" requirement.



## 6. Traceability Table

Mapping between key SRS requirements and design elements.

| SRS Requirement | Description | Mapped Design Element |
| --- | --- | --- |
| **Section 2.2** | Live location of order | Dispatch & Tracking Module |
| **Section 2.3** | Finance agent sees summary | Reporting & PDF Generator Module |
| **Section 2.5** | No internal IT team / low maintenance | Managed Cloud Monolith Deployment |
| **Section 3.1.2** | Generate PDFs internally | Reporting & PDF Generator Module |
| **Section 3.2** | POD management (keep photos) | POD Storage Module & Blob Storage |
| **Section 3.2** | Audit trail for every action | IAM & Audit Module |
| **Section 4.3** | Role-based access on data | IAM & Audit Module |
| **Section 5.1** | 7-year finance retention, 1-year operational | Relational Database (Archiving Rules) |

