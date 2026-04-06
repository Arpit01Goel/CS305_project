# SRS Document

## 1 Introduction
### 1.1 Purpose
This application will serve the purpose of tracking and updating the whole delivery workflow across all wharehouses and for every person involved, replacing current workflow of using phone calls and whatsapp. 

### 1.2 Project Scope
The project will include contact info of operation team for client, delivery request feature, creation of order in db, stock information for all wharehouses, contact info of all drivers, delivery initiation, delivery info (to make bill), delivery status (live location), button to confirm successful delivery.
### 1.3 Product overview

### 1.4 Definitions, Acronyms, and Abbreviations

## 2 Overall Description

### 2.1 Product Perspective
The application acts as a common and universal portal for the complete workflow of the business except for billing by accountants (will generate summary pdf for them to make bills).  
### 2.2 Product Functions
- create an order [added by operation team]
- process/stop order [by warehouse team]
- dispatch order [by dispatcher]
- live location of order [by driver's phone]
- mark placed order [by driver]
- make bill for order [by finance agent]
### 2.3 User classes and characterstics
- operation team members: can initiate/edit orders, check status of delivery
- warehouse supervisers: can put order in waitlist or accept it for dispatchment
- dispatcher: see truck driver's info and give them orders
- truck drivers: give location of phone, buttons to mark successful delivery
- finance agent: see the summary of orders
- owner: require reports 
### 2.4 Operating Environment
- website supported on all devices
### 2.5 Design and Implementation Constraints
- budget; 7-12 lakhs
- Miaintenance: No internal IT team. So minimal or no maintance required product
- No communication with other softwares
### 2.6 User Documentation

### 2.7 Assumptions and Dependencies
- truck drivers have android phone

## 3 Specific Requirements
### 3.1 External Interface Requirements

#### 3.1.1 UI:
 - intutive ui with colorful big buttons for ease of use
#### 3.1.2 Hardware Interface:
 - hardware capable of running websites
#### Software Interfaces:
 - generate pdfs and rest of the work will be done in software itself
#### Communicatons interfaces:

### 3.2 Functional Requirements
- Automated backup in real time
- audit trail: keep log files for every action
- POD management: keep photos of signed delivery slips
- cold backup every year at the end of financial year
- generate reports for owner of business for any amount of time

### 3.3 Performance Requirements
- 100 concurrent users 
- support upto 1500 deliveries per month with increasable



## 4 System Attributes (Non Functional Requirements)
### 4.1 Reliability
- Completely reliable all the time.
### 4.2 Availability
- Can be unavailable for 5 min - 10 minutes in some situation (at max 1 time per day)
### 4.3 Security
- Data can not be leaked
- Role based access on data
### 4.4 Maintainability
- software must be in discrete versions. once build it should run for 5-7 years
### 4.5 Portability
- database portability will not be supported
### 4.6 Performance
- Response time: 300ms 
- 
## 5 Other Requirements
### 5.1 Database Requirements
- financial things -> 7 years
- operational stuff 1 year

### 5.2 Legal and Regulatory

### 5.3 Cultural/Language
