// OpenAPI spec for Swagger UI at /api-docs
const openapiSpec = {
  "openapi": "3.0.3",
  "info": {
    "title": "Ecommerce API",
    "version": "1.0.0",
    "description": "Node.js, Express 5 and MongoDB e-commerce API.\n\n1. Run **Auth → POST /auth/login** with `seed.customer@example.com` / `Seed@12345`.\n2. Copy `data.token` from the response, click **Authorize**, and paste it.\n3. Admin routes need an admin token.\n\nFull docs and diagrams: [README](https://github.com/hanadiOkla/Ecommerce-API#readme)"
  },
  "servers": [
    {
      "url": "/",
      "description": "This server"
    }
  ],
  "components": {
    "securitySchemes": {
      "bearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    }
  },
  "security": [
    {
      "bearerAuth": []
    }
  ],
  "tags": [
    {
      "name": "Health"
    },
    {
      "name": "Auth"
    },
    {
      "name": "Users"
    },
    {
      "name": "Products"
    },
    {
      "name": "Reviews"
    },
    {
      "name": "Cart"
    },
    {
      "name": "Wishlist"
    },
    {
      "name": "Orders (customer)"
    },
    {
      "name": "Orders (admin)"
    },
    {
      "name": "Admin"
    }
  ],
  "paths": {
    "/": {
      "get": {
        "tags": [
          "Health"
        ],
        "summary": "Root",
        "description": "Welcome message with links.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "security": []
      }
    },
    "/health": {
      "get": {
        "tags": [
          "Health"
        ],
        "summary": "Health check",
        "description": "Server is up (does not need the database).",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "security": []
      }
    },
    "/auth/login": {
      "post": {
        "tags": [
          "Auth"
        ],
        "summary": "Login",
        "description": "Logs in the seed customer and saves the token to {{token}}.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Login_customer": {
                  "summary": "Login (customer)",
                  "value": {
                    "email": "seed.customer@example.com",
                    "password": "Seed@12345"
                  }
                },
                "Login_admin": {
                  "summary": "Login (admin)",
                  "value": {
                    "email": "ADMIN_EMAIL",
                    "password": "ADMIN_PASSWORD"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/auth/me": {
      "get": {
        "tags": [
          "Auth"
        ],
        "summary": "Me",
        "description": "Current logged-in user.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        }
      }
    },
    "/auth/register/send-otp": {
      "post": {
        "tags": [
          "Auth"
        ],
        "summary": "Register: send OTP",
        "description": "Sends a 6-digit OTP to the email. Use a real email to receive it.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Register_send_OTP": {
                  "summary": "Register: send OTP",
                  "value": {
                    "username": "Test User",
                    "email": "your.email@example.com",
                    "password": "Test@12345",
                    "phone": "01000000000"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/auth/verify-otp": {
      "post": {
        "tags": [
          "Auth"
        ],
        "summary": "Register: verify OTP",
        "description": "Confirms the account with the OTP from the email.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Register_verify_OTP": {
                  "summary": "Register: verify OTP",
                  "value": {
                    "email": "your.email@example.com",
                    "otp": "123456"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/auth/forgotpassword/send-otp": {
      "post": {
        "tags": [
          "Auth"
        ],
        "summary": "Forgot password: send OTP",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Forgot_password_send_OTP": {
                  "summary": "Forgot password: send OTP",
                  "value": {
                    "email": "your.email@example.com"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/auth/forgotpassword/verify-otp": {
      "post": {
        "tags": [
          "Auth"
        ],
        "summary": "Forgot password: verify OTP and reset",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Forgot_password_verify_OTP_and_reset": {
                  "summary": "Forgot password: verify OTP and reset",
                  "value": {
                    "email": "your.email@example.com",
                    "otp": "123456",
                    "newPassword": "NewPass@123"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/auth/logout": {
      "post": {
        "tags": [
          "Auth"
        ],
        "summary": "Logout",
        "description": "Clears the auth cookie.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        }
      }
    },
    "/users/change-password": {
      "patch": {
        "tags": [
          "Users"
        ],
        "summary": "Change my password",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Change_my_password": {
                  "summary": "Change my password",
                  "value": {
                    "currentPassword": "Seed@12345",
                    "newPassword": "Seed@12345"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/users/{id}": {
      "patch": {
        "tags": [
          "Users"
        ],
        "summary": "Update user (self or admin)",
        "description": "A user can update their own profile. The role cannot be changed here.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Update_user_self_or_admin": {
                  "summary": "Update user (self or admin)",
                  "value": {
                    "username": "Seed Customer",
                    "phone": "01000000000"
                  }
                }
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "Users"
        ],
        "summary": "Get user by id (admin)",
        "description": "**Admin only.**",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      },
      "delete": {
        "tags": [
          "Users"
        ],
        "summary": "Delete user (admin)",
        "description": "**Admin only.** Careful: deletes the user in {{userId}}.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/users/all": {
      "get": {
        "tags": [
          "Users"
        ],
        "summary": "Get all users (admin)",
        "description": "**Admin only.**",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        }
      }
    },
    "/users/add": {
      "post": {
        "tags": [
          "Users"
        ],
        "summary": "Add user (admin)",
        "description": "**Admin only.**",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Add_user_admin": {
                  "summary": "Add user (admin)",
                  "value": {
                    "username": "New User",
                    "email": "new.user@example.com",
                    "password": "Test@12345",
                    "phone": "01000000000"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/products": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "Get all products",
        "description": "Public. Saves the first product id to {{productId}}.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "security": [],
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "1"
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "10"
          },
          {
            "name": "category",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "brand",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "minPrice",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "maxPrice",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "sort",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "-createdAt"
          }
        ]
      },
      "post": {
        "tags": [
          "Products"
        ],
        "summary": "Create product (admin)",
        "description": "**Admin only.** multipart/form-data. Choose up to 5 image files in the images field.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "name": {
                    "type": "string",
                    "example": "Test Product"
                  },
                  "shortDescription": {
                    "type": "string",
                    "example": "Short description"
                  },
                  "description": {
                    "type": "string",
                    "example": "Full description"
                  },
                  "price": {
                    "type": "string",
                    "example": "500"
                  },
                  "discountPrice": {
                    "type": "string",
                    "example": "0"
                  },
                  "stock": {
                    "type": "string",
                    "example": "20"
                  },
                  "category": {
                    "type": "string",
                    "example": "electronics"
                  },
                  "brand": {
                    "type": "string",
                    "example": "TestBrand"
                  },
                  "tags": {
                    "type": "string",
                    "example": "test,new"
                  },
                  "images": {
                    "type": "array",
                    "items": {
                      "type": "string",
                      "format": "binary"
                    },
                    "description": "Up to 5 images"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/products/search": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "Search products",
        "description": "Public text search with filters.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "security": [],
        "parameters": [
          {
            "name": "q",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "phone"
          },
          {
            "name": "category",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "subcategory",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "brand",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "tags",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "minPrice",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "maxPrice",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "sort",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "-createdAt"
          },
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "1"
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "10"
          }
        ]
      }
    },
    "/products/{id}": {
      "get": {
        "tags": [
          "Products"
        ],
        "summary": "Get product by id",
        "description": "Public.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "security": [],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      },
      "delete": {
        "tags": [
          "Products"
        ],
        "summary": "Delete product (admin)",
        "description": "**Admin only.** Careful: deletes the product and its Cloudinary images.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/products/update/{id}": {
      "put": {
        "tags": [
          "Products"
        ],
        "summary": "Update product (admin)",
        "description": "**Admin only.** multipart/form-data. Send only the fields to change.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "price": {
                    "type": "string",
                    "example": "450"
                  },
                  "stock": {
                    "type": "string",
                    "example": "25"
                  },
                  "images": {
                    "type": "array",
                    "items": {
                      "type": "string",
                      "format": "binary"
                    },
                    "description": "Up to 5 images"
                  },
                  "deleteImages": {
                    "type": "string",
                    "example": ""
                  }
                }
              }
            }
          }
        }
      }
    },
    "/products/{id}/reviews": {
      "get": {
        "tags": [
          "Reviews"
        ],
        "summary": "Get product reviews",
        "description": "Public.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "security": [],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      },
      "post": {
        "tags": [
          "Reviews"
        ],
        "summary": "Add review",
        "description": "Rating 1 to 5.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Add_review": {
                  "summary": "Add review",
                  "value": {
                    "rating": 5,
                    "comment": "Great product"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/products/{id}/reviews/{rid}": {
      "delete": {
        "tags": [
          "Reviews"
        ],
        "summary": "Delete review",
        "description": "Owner or admin.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "rid",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/carts": {
      "get": {
        "tags": [
          "Cart"
        ],
        "summary": "Get my cart",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        }
      }
    },
    "/carts/items": {
      "post": {
        "tags": [
          "Cart"
        ],
        "summary": "Add item",
        "description": "Stock is reserved when the item is added.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Add_item": {
                  "summary": "Add item",
                  "value": {
                    "productId": "6b1d4dd709e230bcea99e000",
                    "quantity": 2
                  }
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Cart"
        ],
        "summary": "Update item quantity",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Update_item_quantity": {
                  "summary": "Update item quantity",
                  "value": {
                    "productId": "6b1d4dd709e230bcea99e000",
                    "quantity": 3
                  }
                }
              }
            }
          }
        }
      }
    },
    "/carts/coupon": {
      "post": {
        "tags": [
          "Cart"
        ],
        "summary": "Apply coupon",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Apply_coupon": {
                  "summary": "Apply coupon",
                  "value": {
                    "code": "SAVE10"
                  }
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Cart"
        ],
        "summary": "Remove coupon",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        }
      }
    },
    "/carts/items/{productId}": {
      "delete": {
        "tags": [
          "Cart"
        ],
        "summary": "Remove item",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "parameters": [
          {
            "name": "productId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/carts/clear": {
      "delete": {
        "tags": [
          "Cart"
        ],
        "summary": "Clear cart",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        }
      }
    },
    "/wishlists/my": {
      "get": {
        "tags": [
          "Wishlist"
        ],
        "summary": "Get my wishlist",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        }
      }
    },
    "/wishlists/add/{productId}": {
      "post": {
        "tags": [
          "Wishlist"
        ],
        "summary": "Add to wishlist",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "parameters": [
          {
            "name": "productId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/wishlists/remove/{productId}": {
      "delete": {
        "tags": [
          "Wishlist"
        ],
        "summary": "Remove from wishlist",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "parameters": [
          {
            "name": "productId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/wishlists/clear": {
      "delete": {
        "tags": [
          "Wishlist"
        ],
        "summary": "Clear wishlist",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        }
      }
    },
    "/orders": {
      "post": {
        "tags": [
          "Orders (customer)"
        ],
        "summary": "Create order",
        "description": "Creates an order from the cart. Saves the id to {{orderId}}.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Create_order_cash": {
                  "summary": "Create order (cash)",
                  "value": {
                    "shippingAddress": {
                      "fullName": "Seed Customer",
                      "phone": "01000000000",
                      "country": "Egypt",
                      "city": "Cairo",
                      "address": "123 Test Street",
                      "postalCode": "11511"
                    },
                    "paymentMethod": "cash",
                    "customerNote": ""
                  }
                },
                "Create_order_stripe": {
                  "summary": "Create order (stripe)",
                  "value": {
                    "shippingAddress": {
                      "fullName": "Seed Customer",
                      "phone": "01000000000",
                      "country": "Egypt",
                      "city": "Cairo",
                      "address": "123 Test Street",
                      "postalCode": "11511"
                    },
                    "paymentMethod": "stripe"
                  }
                }
              }
            }
          }
        }
      }
    },
    "/orders/my": {
      "get": {
        "tags": [
          "Orders (customer)"
        ],
        "summary": "My orders",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        }
      }
    },
    "/orders/my/{id}": {
      "get": {
        "tags": [
          "Orders (customer)"
        ],
        "summary": "My order by id",
        "description": "",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/orders/my/{id}/cancel": {
      "patch": {
        "tags": [
          "Orders (customer)"
        ],
        "summary": "Cancel my order",
        "description": "Only before shipping. Restores stock.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/orders/admin": {
      "get": {
        "tags": [
          "Orders (admin)"
        ],
        "summary": "All orders",
        "description": "**Admin only.**",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "1"
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "example": "10"
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "paymentStatus",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "startDate",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "endDate",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/orders/admin/{id}": {
      "get": {
        "tags": [
          "Orders (admin)"
        ],
        "summary": "Order by id",
        "description": "**Admin only.**",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ]
      }
    },
    "/orders/admin/{id}/status": {
      "patch": {
        "tags": [
          "Orders (admin)"
        ],
        "summary": "Update order status",
        "description": "**Admin only.** Allowed: pending→confirmed/processing/cancelled, confirmed→processing/shipped/cancelled, processing→shipped/cancelled, shipped→delivered, delivered→returned.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        },
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Update_order_status": {
                  "summary": "Update order status",
                  "value": {
                    "status": "confirmed",
                    "adminNote": ""
                  }
                }
              }
            }
          }
        }
      }
    },
    "/orders/webhook": {
      "post": {
        "tags": [
          "Orders (admin)"
        ],
        "summary": "Stripe webhook",
        "description": "Called by Stripe only. Without a valid stripe-signature header it returns 400, which is expected.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "201": {
            "description": "Created"
          }
        },
        "security": [],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "examples": {
                "Stripe_webhook": {
                  "summary": "Stripe webhook",
                  "value": {}
                }
              }
            }
          }
        }
      }
    },
    "/admin/dashboard": {
      "get": {
        "tags": [
          "Admin"
        ],
        "summary": "Dashboard",
        "description": "**Admin only.** Revenue, orders by status, customers and more.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        }
      }
    },
    "/admin/carts": {
      "get": {
        "tags": [
          "Admin"
        ],
        "summary": "All carts",
        "description": "**Admin only.**",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        }
      }
    },
    "/admin/wishlists": {
      "get": {
        "tags": [
          "Admin"
        ],
        "summary": "All wishlists",
        "description": "**Admin only.**",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        }
      }
    },
    "/admin/wishlists/stats": {
      "get": {
        "tags": [
          "Admin"
        ],
        "summary": "Wishlist stats",
        "description": "**Admin only.** Most wished products.",
        "responses": {
          "200": {
            "description": "Success"
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Not logged in"
          },
          "404": {
            "description": "Not found"
          },
          "403": {
            "description": "Admin only"
          }
        }
      }
    }
  }
};

export default openapiSpec;
