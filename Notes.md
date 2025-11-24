# Project Notes: LisBridge

## Approach and Design Decisions

1.  **Technology Choices**
    *   **Next.js:** Chosen for its hybrid rendering capabilities, file-based routing, and integrated API routes, which simplifies the project structure. The backend and frontend are colocated in a single application, making it easy to manage.
    *   **TypeScript:** Used to ensure type safety and improve code quality. It helps catch errors early and makes the codebase easier to maintain and refactor.
    *   **Tailwind CSS:** Selected for its utility-first approach, which allows for rapid UI development without writing custom CSS. It keeps the styling consistent and easy to manage.
    *   **React Hook Form + Zod:** This combination provides a powerful and declarative way to manage forms and validation. Zod handles schema validation on both the client and server, ensuring data integrity.

2.  **State Management**
    *   For this assignment, a simple in-memory data store (`clientStore`) was implemented for client-side state management. This avoids the complexity of a full-fledged state management library like Redux or MobX, which would be overkill for a project of this scale.
    *   The store uses a simple subscription model to notify components of changes, ensuring the UI stays in sync with the underlying data.

3.  **API Design**
    *   The API follows RESTful principles, with clear and predictable endpoints for each resource.
    *   In-memory storage was used for simplicity, as requested in the assignment. For a production application, this would be replaced with a persistent database.

## How I Would Extend This for Production

1.  **Persistent Database**
    *   Replace the in-memory data store with a robust database like PostgreSQL or MongoDB. This would ensure data persistence and allow for more complex queries.

2.  **Robust Authentication and Authorization**
    *   Implement a proper authentication system using JWTs (JSON Web Tokens) or a service like Auth0. This would provide secure access to the API and dashboard.
    *   Add role-based access control (RBAC) to restrict certain actions to authorized users (e.g., only admins can register new devices).

3.  **Secure Device-to-Server Communication**
    *   To secure communication between devices and the server, I would use a combination of:
        *   **TLS/SSL:** Encrypt all communication to prevent eavesdropping.
        *   **Client Certificates:** Issue a unique certificate to each device to ensure that only authorized devices can connect to the server.
        *   **API Keys:** Use API keys as an additional layer of security to authenticate and authorize devices.

4.  **Scalability and Performance**
    *   Implement caching strategies (e.g., Redis) to reduce database load and improve API response times.
    *   Use a message queue (e.g., RabbitMQ) to handle asynchronous tasks like processing test results, ensuring the API remains responsive under load.

## Challenges Faced

*   **Client-Side State Synchronization:** Ensuring the UI updates correctly when data changes can be tricky. The simple pub/sub model in `clientStore` works well for this project, but a more complex application might require a more sophisticated state management solution.
*   **Time Constraints:** With more time, I would have added more comprehensive test coverage and refined the UI further.

## What I Would Add with More Time

*   **Real-time Device Status:** Implement WebSockets to provide real-time updates on device status without needing to refresh the page.
*   **User Management:** Add a user management interface to allow admins to add, edit, and remove users.
*   **Audit Logs:** Keep a record of all significant events (e.g., device registration, status changes) for auditing and debugging purposes.
*   **End-to-End Testing:** Write end-to-end tests using a framework like Cypress to ensure the application works as expected from the user's perspective.