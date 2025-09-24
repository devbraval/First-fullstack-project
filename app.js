if(process.env.NODE_ENV != "production"){
    require('dotenv').config();
}

console.log(process.env.SECRET);
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
app.set("views",path.join(__dirname,"views"));
app.set("view engine","ejs");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError");
const listingsRouter = require("./routes/listing");
const reviewsRouter = require("./routes/review");
const userRouter = require("./routes/user");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;


const User = require("./models/user");


app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname,"public")));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
// routes/index.js
app.get("/map", (req, res) => {
    res.render("map");
});

app.get("/privacy",(req,res)=>{
    res.render("privacy.ejs");
});
app.get("/terms",(req,res)=>{
    res.render("terms.ejs");
});
const dbUrl = process.env.ATLASTDB_URL;
const store = MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{
        secret:process.env.SECRET,
    },
    touchAfter:24*3600,
});

store.on("error",()=>{
    console.log("ERROR in MONGO SESSION STORE",err);
})
const sessionOption = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    }
};


passport.use(new LocalStrategy(User.authenticate()));
const port = 8080;
// const mongoose_url = "mongodb://127.0.0.1:27017/wanderlust";

main().then(()=>{
    console.log("connected to DB");
}).catch((err)=>{
    console.log(err);
});
async function main() {
    await mongoose.connect(dbUrl);
}
// app.get("/",(req,res)=>{
//     res.send("working");
// });


app.use(session(sessionOption));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());


passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user; 
    next();
});

app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",userRouter);    

// app.get("/demouser", async (req, res, next) => {
//     try {
//         let fakeUser = new User({
//             email: "student@gmail.com",
//             username: "delta-student",
//         });
//         let registeredUser = await User.register(fakeUser, "helloworld");
//         res.send(registeredUser);
//     } catch (err) {
//         console.error(" Error creating demo user:", err.message);
//         res.status(500).send("Error: " + err.message);
//     }
// });

app.all("/", (req, res, next) => {
    next(new ExpressError(404, "page not found!"));
});
app.all("/*path",(req,res,next)=>{
    next(new ExpressError(404,"page not found!"));
});

app.use((err,req,res,next)=>{
    let {statusCode=500,message="something went wrong!"} = err;
    res.status(statusCode).render("error.ejs",{message});
    // res.status(statusCode).send(message);
});


app.listen(port,()=>{
    console.log(`app is listening on ${port}`);
    
});
