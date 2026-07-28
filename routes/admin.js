var express = require('express');
var router = express.Router();
var productHelpers = require('../helpers/product-helpers');
const fs = require('fs');
const path = require('path');

/* GET users listing. */
router.get('/', function (req, res, next) {
  productHelpers.getAllProducts().then((products)=>{
    res.render('admin/view-products', { admin: true, products });
  })
});

router.get('/add-product', (req, res) => {
  res.render('admin/add-product');
})

router.post('/add-product', (req, res) => {
  productHelpers.addProduct(req.body,(id)=>{
    let image=req.files.image;
    image.mv('./public/product-images/'+id+'.jpg',(err,done)=>{
      if(!err){
        res.redirect("/admin")
      }
    })
  })
})

router.get('/delete-product/:id', (req, res) => {
    const proId = req.params.id;

    console.log("Product ID:", proId);

    const imagePath = path.join(__dirname, '../public/product-images', proId + '.jpg');

    console.log("Image Path:", imagePath);
    console.log("Exists:", fs.existsSync(imagePath));

    productHelpers.deleteProduct(proId).then(() => {
        fs.unlink(imagePath, (err) => {
            console.log("unlink error:", err);

            res.redirect('/admin');
        });
    });
});

router.get('/edit-product/:id',async(req,res)=>{
  let product=await productHelpers.getProductDetails(req.params.id)
  res.render('admin/edit-product',{product})
})

router.post('/edit-product/:id',(req,res)=>{
  let id=req.params.id
  productHelpers.updateProduct(req.params.id,req.body).then((response)=>{
    res.redirect('/admin')
    if(req.files.image){
      let image=req.files.image
      image.mv('./public/product-images/'+id+'.jpg')
    }
  })
})

module.exports = router;
