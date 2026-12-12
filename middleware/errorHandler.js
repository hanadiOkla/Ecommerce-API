export const errorHandler = (err, req ,res,  next ) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal server error";


    if(err.type === "entity.parse.failed"){
        statusCode = 400;
        message = "Invalid JSON in request body";
    }
    if(err.name === "ValidationError"){
        statusCode = 400;
        message = Object.values(err.errors).map((e) => e.message).join(", ");
    }
    if(err.code === 11000){
        statusCode = 409;
        const field = Object.keys(err.keyValue || {})[0] ||"Field";
        message = `${field} already exists`;
    }
    if(err.name === "CastError"){
        statusCode = 400;
        message = `Invalid ${err.path}: ${err.value}`;
    }
    if (err.name === "MulterError") {
        statusCode = 400;
        message = err.message;
    }
    if(process.env.NODE_ENV !== "production"){
        console.error(err);
    }
    res.status(statusCode).json({ success: false, message});
};