var express = require('express');
var router = express.Router();
var productHelpers = require('../helpers/product-helpers');
const userHelpers = require('../helpers/user-helpers');
const verifyLogin=(req,res,next)=>{
  if(req.session.user){
    next()
  } else {
    // If it's an AJAX request, return 401 JSON so the client can handle it
    if(req.xhr || req.headers['x-requested-with'] === 'XMLHttpRequest'){
      res.status(401).json({status:false, redirect:'/login'})
    } else {
      res.redirect('/login')
    }
  }
}

/* GET home page. */
router.get('/',async function (req, res, next) {
  let user=req.session.user
  let cartCount=null
  if(user){
    cartCount=await userHelpers.getCartCount(user._id)
  }
  let [products, categories] = await Promise.all([
    productHelpers.getAllProducts(),
    productHelpers.getAllCategories()
  ])
  res.render('user/view-products', { admin: false, products, user, cartCount, categories, activeCategory: 'all' });
});

router.get('/category/:name', async function(req, res, next){
  let user=req.session.user
  let cartCount=null
  if(user){
    cartCount=await userHelpers.getCartCount(user._id)
  }
  let categoryName=req.params.name
  let [products, categories] = await Promise.all([
    productHelpers.getProductsByCategory(categoryName),
    productHelpers.getAllCategories()
  ])
  res.render('user/view-products', { admin: false, products, user, cartCount, categories, activeCategory: categoryName });
}); 

router.get('/login',(req,res)=>{
  if(req.session.user){
    res.redirect('/')
  } else {

    res.render('user/login',{"loginErr":req.session.userLoginErr})
    req.session.userLoginErr=false
  }
})

router.get('/signup',(req,res)=>{
  res.render('user/signup')
})

router.post('/signup',(req,res)=>{
  userHelpers.doSignup(req.body).then((response)=>{
    req.session.loggedIn=true
    req.session.user=response
    res.redirect('/')
  })
})

router.post('/login',(req,res)=>{
  userHelpers.doLogin(req.body).then((response)=>{
    if(response.status){
      req.session.loggedIn=true
      req.session.user=response.user
      res.redirect('/')
    }else{
      req.session.userLoginErr="Invalid username or password."
      res.redirect('/login')
    }
  })
})

router.get('/logout',(req,res)=>{
  req.session.user = null
  res.redirect('/')
})

router.get('/cart', verifyLogin, async(req,res)=>{
  let user=req.session.user
  let cartCount=await userHelpers.getCartCount(user._id)
  let products=await userHelpers.getCartProducts(user._id)
  let totalValue=0
  if(products.length>0){
    totalValue=await userHelpers.getTotalAmount(user._id)
  }
  res.render('user/cart', {products, user, totalValue, cartCount})
})

router.get('/add-to-cart/:id',verifyLogin,(req,res)=>{
  userHelpers.addToCart(req.params.id,req.session.user._id).then(()=>{
    res.json({status:true})
  })
})

router.post('/change-product-quantity', (req, res) => {
  userHelpers.changeProductQuantity(req.body).then(async (response) => {
    let userId = req.body.user
    if (!userId || userId === '[object Object]' || typeof userId !== 'string') {
      userId = req.session.user ? req.session.user._id : null
    }
    if (userId) {
      response.total = await userHelpers.getTotalAmount(userId)
    } else {
      response.total = 0
    }
    res.json(response)
  }).catch((err) => {
    console.error("Error changing product quantity:", err)
    res.status(500).json({ status: false, error: err.message })
  })
})

router.get('/place-order',verifyLogin ,async(req,res)=>{
  let user=req.session.user
  let total=await userHelpers.getTotalAmount(user._id)
  let cartCount=await userHelpers.getCartCount(user._id)
  res.render('user/place-order',{total, user, cartCount})
})

router.post('/place-order',async(req,res)=>{
  let products=await userHelpers.getCartProductList(req.body.userId)
  let totalPrice=await userHelpers.getTotalAmount(req.body.userId)
  userHelpers.placeOrder(req.body,products,totalPrice).then((orderId)=>{
    if(req.body['payment-method']==='COD'){
      res.json({codSuccess:true})
    }else{
      userHelpers.generateRazorypay(orderId,totalPrice).then((response)=>{
        res.json(response)
      })
    }
  })
})

router.get('/order-success',async(req,res)=>{
  let user=req.session.user
  let cartCount=user ? await userHelpers.getCartCount(user._id) : null
  res.render('user/order-success',{user, cartCount})
})

router.get('/orders',verifyLogin,async(req,res)=>{
  let user=req.session.user
  let [orders, cartCount]=await Promise.all([
    userHelpers.getUserOrders(user._id),
    userHelpers.getCartCount(user._id)
  ])
  res.render('user/orders',{user, orders, cartCount})
})

router.get('/view-order-products/:id',async(req,res)=>{
  let user=req.session.user
  let cartCount=user ? await userHelpers.getCartCount(user._id) : null
  let products=await userHelpers.getOrderProducts(req.params.id)
  res.render('user/view-order-products',{user, products, cartCount})
})

// ---- User Profile ----
router.get('/profile', verifyLogin, async (req, res) => {
  let user = await userHelpers.getUserById(req.session.user._id)
  let cartCount = await userHelpers.getCartCount(user._id)
  let orderCount = (await userHelpers.getUserOrders(user._id)).length
  res.render('user/profile', { user, cartCount, orderCount, admin: false, profileSuccess: req.session.profileSuccess || null, profileErr: req.session.profileErr || null })
  req.session.profileSuccess = null
  req.session.profileErr = null
})

router.post('/profile', verifyLogin, async (req, res) => {
  try {
    // Password change validation
    if (req.body.newPassword && req.body.newPassword !== req.body.confirmNewPassword) {
      req.session.profileErr = 'New passwords do not match.'
      return res.redirect('/profile')
    }
    let updatedUser = await userHelpers.updateUserProfile(req.session.user._id, req.body)
    // Refresh session with updated user data
    req.session.user = updatedUser
    req.session.profileSuccess = 'Profile updated successfully!'
    res.redirect('/profile')
  } catch (err) {
    req.session.profileErr = 'Something went wrong. Please try again.'
    res.redirect('/profile')
  }
})

// Search suggestions API
router.get('/search/suggestions', async (req, res) => {
  const query = (req.query.q || '').trim()
  if (query.length < 2) return res.json({ suggestions: [] })
  try {
    const products = await productHelpers.searchProducts(query)
    const suggestions = products.map(p => ({
      id:       p._id,
      name:     p.name,
      price:    p.price,
      category: p.category || '',
      image:    `/product-images/${p._id}.jpg`
    }))
    res.json({ suggestions })
  } catch (err) {
    res.json({ suggestions: [] })
  }
})

router.post('/verify-payment',(req,res)=>{
  userHelpers.verifyPayment(req.body).then(()=>{
    userHelpers.changePaymentStatus(req.body['order[receipt]']).then(()=>{
      res.json({status:true})
    })
  }).catch((err)=>{
    res.json({status: false,errMsg:''})
  })
})

module.exports = router;
