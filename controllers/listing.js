
const Listing = require("../models/listing");
const { default: mongoose } = require("mongoose");
const {validateReview} = require("../middleware");

module.exports.index = async (req, res) => {
    const category = req.query.category;   // no need for ?.
    let alllisting;

    if (category) {
        // Exact match filter
        alllisting = await Listing.find({ category: category });
    } else {
        alllisting = await Listing.find({});
    }

    res.render("index.ejs", { alllisting, category });
};


module.exports.renderNewForm = (req,res)=>{
    res.render("new.ejs");
};

module.exports.showListings = async(req,res)=>{
    let {id} = req.params;
      if (!mongoose.isValidObjectId(id)){
        req.flash("error","Listing you requested for dose not exist");
        return res.redirect("/listings");
    }
        
    const listing = await Listing.findById(id).populate({path:"reviews",populate:{
        path:'author',
    },}).populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist.");
        return res.redirect("/listings");  
    }
    
    console.log(listing);
    res.render("show.ejs",{listing});
    
};

module.exports.createListings = async(req,res)=>{
    const url = req.file.path;
    const filename = req.file.filename;
    console.log(url, "..", filename);
    const newlisting = new Listing(req.body.listing);
    newlisting.owner = req.user._id;
    newlisting.image = {url,filename};
    await newlisting.save();
    req.flash("success","New Listing Created");
    res.redirect("/listings");

};

module.exports.renderEditForm = async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist.");
        return res.redirect("/listings");  
    }
    let originalImagUrl=listing.image.url;
    originalImagUrl.replace("/upload","/upload/h_300,w_250");
    res.render("edit.ejs",{listing,originalImagUrl});
};

module.exports.updateListing = async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});
    if(typeof req.file!=="undefined"){
        const url = req.file.path;
        const filename = req.file.filename;
        listing.image = {url,filename};
        await listing.save();
    }
    
    req.flash("success","Listing Updated!");
    res.redirect(`/listings/${id}`);
    
};

module.exports.destroyListing = async(req,res)=>{
    let {id} = req.params;
    let deletedlisting= await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted");
    res.redirect("/listings");
};