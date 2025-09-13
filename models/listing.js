const mongoose = require("mongoose");
const review = require("./review");
const schema =mongoose.Schema;
const Review = require("./review");
const { required } = require("joi");
const listingSchema = new schema({
    title:{
        type:String,
        require:true,
    },
    description:String,
      image: {
        url:String,
        filename:String,
  },
    price:Number,
    location:String,
    country:String,
    reviews:[
      {
        type:schema.Types.ObjectId,
        ref:"Review",
      }
    ],
    owner:{
      type:schema.Types.ObjectId,
      ref:"User",
    },
   geometry : {
  type: {
    type: String,
    enum: ['Point'],
    default: 'Point'
  },
  coordinates: {
    type: [Number],
    default: [0, 0]
  }
},

  category: {
  type: String,
  enum: [
    "Trending",
    "Iconic Cities",
    "Mountain",
    "Castles",
    "Amazing Pooles",
    "Camping",
    "Farms",
    "Arctic"
  ],
},

});

listingSchema.post("findOneAndDelete",async(Listing)=>{
  if(Listing){
    await Review.deleteMany({_id:{$in: Listing.reviews}});
    
  }
})

const Listing = mongoose.model("Listing",listingSchema);
module.exports= Listing;
