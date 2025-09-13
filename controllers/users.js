const User = require("../models/user");
module.exports.randerSignupForm = (req,res)=>{
    res.render("user/signup.ejs");
};
module.exports.signup = async(req,res)=>{
    try{
        let {username,email,password} = req.body;
    const newuser = new User({email,username});
    const registeredUser = await User.register(newuser,password);
    req.login(registeredUser,(err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","Welcome to wonderlust");
        res.redirect("/listings");

    });
    }catch(e){
        req.flash("error",e.message);
        res.redirect("/signup");
        }
    
};

module.exports.randerLoginForm =(req,res)=>{
    res.render("user/login.ejs");
};

module.exports.login=(req,res)=>{
   req.flash("success","Welcome back to Wanderlust");
   let redirectUrl = res.locals.redirectUrl||"/listings";
   res.redirect(redirectUrl);
};

module.exports.logout = (req,res,next)=>{
    req.logOut((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","your are logged out!");
        res.redirect("/listings");

    });

};