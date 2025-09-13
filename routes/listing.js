const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const multer  = require('multer');
const {storage} = require("../cloudConfig");
const {isLoggedIn,isOwner,validateListing,validateReview} = require("../middleware");
const listingController  = require("../controllers/listing");
const upload = multer({storage});
const fetch = require("node-fetch");
const Listing = require("../models/listing");

// ========== INDEX + CREATE ==========
router.route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(async (req, res) => {
      const { title, location, country } = req.body.listing;

      // Free Nominatim Geocoding API
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location + " " + country)}`
      );
      const geoData = await geoRes.json();

      console.log("🌍 Nominatim GeoData:", geoData);  // ✅ DEBUG LOG

      let coordinates = [0, 0]; // fallback
      if (geoData.length > 0) {
        coordinates = [
          parseFloat(geoData[0].lon),
          parseFloat(geoData[0].lat)
        ];
      }

      // create new listing with GeoJSON
      const newListing = new Listing({
        ...req.body.listing,
        geometry: {
          type: "Point",
          coordinates
        },
        owner: req.user._id
      });

      if (req.file) {
        newListing.image = { url: req.file.path, filename: req.file.filename };
      }

      await newListing.save();
      req.flash("success", "Successfully created a new listing!");
      res.redirect(`/listings/${newListing._id}`);
    })
  );


// ========== NEW ==========
router.get("/new", isLoggedIn, listingController.renderNewForm);

// SEARCH ROUTE
router.get("/search", wrapAsync(async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim() === "") {
    req.flash("error", "Please enter a destination to search!");
    return res.redirect("/listings");
  }

  const alllisting = await Listing.find({
   $or: [
    { location: { $regex: q, $options: "i" } },
    { country: { $regex: q, $options: "i" } },
    { title: { $regex: q, $options: "i" } }
  ]
  });

  res.render("index", { alllisting, category: q, searchQuery: q });
}));





// ========== SHOW / UPDATE / DELETE ==========
router.route("/:id")
 .get(wrapAsync(listingController.showListings))
 .put(
    isLoggedIn,
    isOwner,
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(async (req, res) => {
      const { id } = req.params;
      const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

      // if location changed → update coordinates
     if (req.body.listing.location || req.body.listing.country) {
  const geoRes = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(req.body.listing.location + " " + req.body.listing.country)}`
  );
  const geoData = await geoRes.json();

  console.log("🌍 Update GeoData:", geoData); // ✅ DEBUG LOG

  if (geoData.length > 0) {
    listing.geometry = {
      type: "Point",
      coordinates: [
        parseFloat(geoData[0].lon),
        parseFloat(geoData[0].lat)
      ]
    };
  }
}


      if (req.file) {
        listing.image = { url: req.file.path, filename: req.file.filename };
      }

      await listing.save();
      req.flash("success", "Successfully updated the listing!");
      res.redirect(`/listings/${listing._id}`);
    })
 )
 .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));


// ========== EDIT ==========
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));
router.get("/search",wrapAsync(async(req,res)=>{
  const q = req.query;
  if(!q || q.trime() === ""){
    req.flash("error","Pleas enter destination to search");
    return res.redirect("/listings");
  }
  let listing = await Listing.find({
    location:{$regex:q,$option: "i"}
  });

  res.render("index.ejs",{listing,searchQuery :q});
}));


module.exports = router;
