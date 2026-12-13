# Core Design: Communities Platform

The core is a REST API (NestJS) that lets people create and join communities,
post inside them, and discuss. This document covers the first slice: users,
roles, entities and the API surface. The Communities Module is implemented
first, with an in-memory store that is replaced by MongoDB later.

## 1. User Stories

1. As a visitor, I want to register and log in so that I can take part in communities.
2. As a member, I want to browse and search communities by name so that I can find ones that interest me.
3. As a member, I want to view a community's details so that I can decide whether to join.
4. As a member, I want to create a community so that I can gather people around a topic.
5. As a member, I want to join and leave a public community so that I control what I follow.
6. As a community owner, I want to approve or reject join requests to my private community so that I control who belongs.
7. As a member, I want to write posts in communities I belong to so that I can share information.
8. As a member, I want to comment on posts so that I can discuss them with others.
9. As a community moderator, I want to remove inappropriate posts and comments so that the space stays safe.
10. As a platform admin, I want to suspend a user or remove a community so that I can enforce platform rules.

## 2. Roles

Roles exist at two levels.

### Platform level (stored on the User)

| Role | Can do |
|------|--------|
| `admin` | Everything a member can, plus suspend users and remove any community, post or comment |
| `member` | Register, browse communities, create communities, join/leave, post and comment where permitted |

### Community level (stored on the Membership)

| Role | Can do |
|------|--------|
| `owner` | Everything a moderator can, plus edit or delete the community and promote/demote moderators |
| `moderator` | Approve join requests, remove posts and comments in that community |
| `member` | Read, post and comment in that community |

A user's platform role and community role are independent: a platform `member`
can be the `owner` of one community and a plain `member` of another.

## 3. Entities

### User
| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique identifier |
| name | string | Display name |
| email | string | Unique, used to log in |
| passwordHash | string | Never returned by the API |
| role | `admin` \| `member` | Platform role |
| createdAt | Date | |

### Community
| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique identifier |
| name | string | Required, searchable |
| description | string | Optional, defaults to empty |
| type | `public` \| `private` | Private requires approval to join |
| createdAt | Date | Set by the server |

### Membership
| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique identifier |
| userId | string | References User |
| communityId | string | References Community |
| role | `owner` \| `moderator` \| `member` | Community role |
| status | `pending` \| `active` | `pending` for private communities awaiting approval |
| joinedAt | Date | |

### Post
| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique identifier |
| communityId | string | References Community |
| authorId | string | References User |
| title | string | |
| body | string | |
| createdAt | Date | |

### Comment
| Field | Type | Notes |
|-------|------|-------|
| id | string | Unique identifier |
| postId | string | References Post |
| authorId | string | References User |
| body | string | |
| createdAt | Date | |

## 4. API

All routes are prefixed with `/api`. "Status" is the module-level state:
**Now** is implemented in this iteration, **Planned** comes later.

| Method | Path | Description | Auth / Role | Success | Errors | Status |
|--------|------|-------------|-------------|---------|--------|--------|
| GET | `/api/communities` | List communities; optional `?search=` matches names (case-insensitive) | Public | 200 + array | | Now |
| GET | `/api/communities/:id` | Get one community | Public | 200 + community | 404 if missing | Now |
| POST | `/api/communities` | Create a community | Member | 201 + community | 400 if name missing or type invalid | Now |
| PATCH | `/api/communities/:id` | Edit a community | Community owner | 200 | 403, 404 | Planned |
| DELETE | `/api/communities/:id` | Delete a community | Owner or admin | 204 | 403, 404 | Planned |
| POST | `/api/auth/register` | Register a user | Public | 201 | 400, 409 | Planned |
| POST | `/api/auth/login` | Log in | Public | 200 + token | 401 | Planned |
| POST | `/api/communities/:id/join` | Join or request to join | Member | 201 | 404, 409 | Planned |
| DELETE | `/api/communities/:id/membership` | Leave a community | Member | 204 | 404 | Planned |
| GET | `/api/communities/:id/posts` | List posts | Member (private) / Public | 200 | 403, 404 | Planned |
| POST | `/api/communities/:id/posts` | Create a post | Community member | 201 | 400, 403 | Planned |
| POST | `/api/posts/:id/comments` | Comment on a post | Community member | 201 | 400, 403, 404 | Planned |

### Community object

```json
{
  "id": "b1f6c2de-5a0e-4d7b-9a5a-2f1d3c8e9a10",
  "name": "Garissa Coders",
  "description": "Developers building for the community",
  "type": "public",
  "createdAt": "2026-12-13T09:00:00.000Z"
}
```

## Storage note

`CommunitiesService` holds communities in a private array and exposes async
methods. Replacing the array with a MongoDB model changes only the service;
`CommunitiesController` stays untouched.