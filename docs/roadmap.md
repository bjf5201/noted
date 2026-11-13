# Roadmap

## Phase 1 - MVP

### Stage A - API Design

- OpenAPI contract
- Schemas and Models

### Stage B - Endpooint Creation

- Repositories
- Services
- Controllers
- Routes

### Stage C - CI/CD

- Production Docker container / Docker compose
- GitHub Actions
  - Lint
  - Test
  - Security
    - [ZAP API scan](https://github.com/marketplace/actions/zap-api-scan)

### Stage D - Security Review

- [ ] Review security requirements (see [OWASP's Web Security Testing Guide](https://wstg.owasp.org/v4.2/3-The_OWASP_Testing_Framework/0-The_Web_Security_Testing_Framework/#phase-21-review-security-requirements))
- [ ] HTTP Headers
  - [ ] [OWASP Secure Headers Project - Best Practices](https://secure-headers-project.owasp.org/best-practices/)
  - [ ] [OWASP Secure Headers Project - GitHub](https://github.com/OWASP/secure-headers-project/blob/master/README.md)

## Phase 2 - Improvements

- [ ] Add functionality for users to decide if their profiles will be public or visible to followers only and iftheirnotes will be public, private, or visible to followers only by default (individual notes can have a differentsettingfrom the user's profile and from the user's other notes)
- [ ] Add following functionality
- [ ] Add "like" functionality
- [ ] Add "save" functionality
  - [ ] Add ability for user's to save notes to different "collections"
- [ ] Create a `GET /notes/explore` endpoint for users to explore user's with public profiles
  - [ ] Add ability to query this endpoint for users based on the tags they create notes about, the tags they follow,keywords in their profile, name, etc.
  - [ ] Add pagination/filtering to this page's query function
