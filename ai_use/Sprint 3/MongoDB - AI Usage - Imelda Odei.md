# Backend MongoDB Atlas + .env 

**Team member:** Imelda Odei
**AI tool:** ChatGPT 
**Repo:** https://github.com/vnnguy30/FA26-CIS3339-Group26-Project.git

This is how I used AI while doing my work. The prompts are in my own words, and the responses are summarized. This record describes implementation of MongoDB and test guidance; it does not claim that the AI changed code. 

## MongoDB Atlas Configuration
**Prompt** I asked how to migrate our MongoDB database from localhost to MongoDB Atlas so that our professor could access and grade the application without needing my local database.

**Response** ChatGPT provided step-by-step instructions for creating an Atlas cluster, configuring database users and network access, obtaining a connection string, and updating the backend .env file. It also recommended limiting database user permissions to the project's database.

### Database Connection Troubleshooting
**Prompt** I asked for assistance resolving several MongoDB connection errors, including DNS resolution errors, authentication failures, and IP access restrictions.

**Response** ChatGPT explained the potential causes of each error and provided troubleshooting commands. It guided me through checking DNS settings, network connectivity, database credentials, and alternative MongoDB connection strings until the backend successfully connected to Atlas.

#### Database Initialization 
**Prompt** I asked how to initialize the database with the required sample records and verify that the initialization process met the project requirements.

**Response** ChatGPT guided me through running npm run db:init and reviewing the generated organizations, users, clients, services, events, and registrations. It instructed me to run the initialization command a second time to verify that duplicate records were not created, confirming idempotency.

##### Frontend and Backend Integration
**Prompt**I asked how to verify that the frontend and backend communicated correctly after migrating the database to MongoDB Atlas

**Response**ChatGPT provided instructions for starting both servers, reviewing the frontend environment configuration, testing the viewer and editor accounts, and running npm run build to verify that the frontend could successfully compile for production.

###### Authentication and Authorization 
**Prompt** I asked how to confirm that viewer and editor permissions were enforced by both the frontend and backend.

**Response**ChatGPT reviewed the existing s1-security-check.js file and instructed me to execute the automated security tests. It also provided curl commands to test authenticated and unauthenticated requests against the running backend. The results confirmed that viewers could retrieve records but could not perform restricted write operations.