# Environment Variables Setup

## Location

The `.env` file must be placed at:

```
backend/.env
```

## Format

Create `backend/.env` (or copy from `backend/.env.example`) with the following variables:

### Server
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | `8000` |

### Database
| Variable | Description | Example |
|----------|-------------|---------|
| `mongodb_URL` | MongoDB connection string | `mongodb://127.0.0.1:27017/Campus-Engagement` |

### Authentication
| Variable | Description | Example |
|----------|-------------|---------|
| `JWT_SECRET` | Secret key for JWT token signing | `your_jwt_secret_key` |

### Cloudinary (Image Upload)
| Variable | Description |
|----------|-------------|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### SMTP (Email)
| Variable | Description | Default |
|----------|-------------|---------|
| `SMTP_HOST` | SMTP server host | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_SECURE` | Use SSL/TLS | `false` |
| `SMTP_USER` | SMTP email address | - |
| `SMTP_PASS` | SMTP app password | - |
| `SMTP_FROM` | Sender email address | `noreply@campus.edu` |

## Quick Start

```bash
cp backend/.env.example backend/.env
# Then edit backend/.env with your values
```

> Note: The frontend does not require any environment variables.
