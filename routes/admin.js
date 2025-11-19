var express = require('express');
var router = express.Router();
var productHelpers = require('../helpers/product-helpers')

/* GET users listing. */
router.get('/', function (req, res, next) {
  let products = [
    {
      name: "Iphone 17",
      category: "Mobile",
      description: "This is good mobile",
      image:
        "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTvEXfp1SdQEEdDAbdg9QZv5b76ARFBvvvpDM120B4Ga7KjmIMVTkT3dVR62WQ_ECwKdNRaLbpB0GWecPqL1IJzriypufOQSh7kOhkhL7Q_&usqp=CAc",
    },
    {
      name: "Iphone 17 Pro",
      category: "Mobile",
      description: "This is good mobile",
      image:
        "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRcHdAlocXvetMNYCu5HajE1eU2BBxDX3FUt8ksN_KNzGIuwggJFZY9-r3Y6UPNUHxXWFAj7j-YO47sbwyHK5US0N7jSp1ubmsn10X5U3lJWNVRL0WII1hMy1B0eft7apHoUXZwwqcD&usqp=CAc",
    },
    {
      name: "Iphone 17 Pro Max",
      category: "Mobile",
      description: "This is good mobile",
      image:
        "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTvEXfp1SdQEEdDAbdg9QZv5b76ARFBvvvpDM120B4Ga7KjmIMVTkT3dVR62WQ_ECwKdNRaLbpB0GWecPqL1IJzriypufOQSh7kOhkhL7Q_&usqp=CAc",
    },
    {
      name: "Iphone 17 Air",
      category: "Mobile",
      description: "This is good mobile",
      image:
        "https://encrypted-tbn0.gstatic.com/shopping?q=tbn:ANd9GcTvEXfp1SdQEEdDAbdg9QZv5b76ARFBvvvpDM120B4Ga7KjmIMVTkT3dVR62WQ_ECwKdNRaLbpB0GWecPqL1IJzriypufOQSh7kOhkhL7Q_&usqp=CAc",
    }
  ];
  res.render('admin/view-products', { admin: true, products });
});

router.get('/add-product', (req, res) => {
  res.render('admin/add-product');
})

router.post('/add-product', (req, res) => {
  console.log(req.body);
  console.log(req.files.image);
  productHelpers.addProduct(req.body,(id)=>{
    let image=req.files.image;
    image.mv('./public/product-images/'+id+'.jpg',(err,done)=>{
      if(!err){
        res.render("admin/add-product")
      }else{
        console.log(err)
      }
    })
  })
})

module.exports = router;
