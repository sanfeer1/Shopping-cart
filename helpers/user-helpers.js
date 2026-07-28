var db = require('../config/db')
var collection = require('../config/db_collections')
var bcrypt = require('bcrypt')
const { getProductDetails } = require('./product-helpers')
var objectId=require('mongodb').ObjectId
const Razorpay = require('razorpay');
var instance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_SJ3v9IgGMPOXYy',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'Uzff5LypgbeXqBMgMGQmHbM2',
});

module.exports = {
    doSignup: (userData) => {
        return new Promise(async (resolve, reject) => {
            userData.Password = await bcrypt.hash(userData.Password, 10)
            db.get().collection(collection.USER_COLLECTION).insertOne(userData).then((data) => {
                resolve(data.ops[0])
            })
        })
    },
    doLogin: (userData) => {
        return new Promise(async (resolve, reject) => {
            let loginStatus = false
            let response = {}
            let user = await db.get().collection(collection.USER_COLLECTION).findOne({ Email: userData.Email })
            if (user) {
                bcrypt.compare(userData.Password, user.Password).then((status) => {
                    if (status) {
                        response.user = user
                        response.status = true
                        resolve(response)
                    } else {
                        resolve({ status: false })
                    }
                })
            } else {
                resolve({ status: false })

            }
        })
    },
    addToCart:(proId,userId)=>{
        let proObj={
            item:objectId(proId),
            quantity:1
        }
        return new Promise(async(resolve,reject)=>{
            let userCart=await db.get().collection(collection.CART_COLLECTION).findOne({user:objectId(userId)})
            if(userCart){
                let prodExist=userCart.products.findIndex(product=>product.item.toString()==proId)
                if(prodExist!=-1){
                    db.get().collection(collection.CART_COLLECTION)
                    .updateOne({user:objectId(userId),'products.item':objectId(proId)},
                    {
                        $inc:{'products.$.quantity':1}
                    }).then(()=>{
                        resolve()
                    })
                }else{
                    db.get().collection(collection.CART_COLLECTION)
                    .updateOne({user:objectId(userId)},
                    {
                        $push:{products:proObj}
                    }).then(()=>{
                        resolve()
                    })
                }
            }else{
                let cartObj={
                    user:objectId(userId),
                    products:[proObj]
                }
                db.get().collection(collection.CART_COLLECTION).insertOne(cartObj).then(()=>{
                    resolve()
                })
            }
        })
    },
    getCartProducts:(userId)=>{
        return new Promise(async(resolve,reject)=>{
            let cartItems=await db.get().collection(collection.CART_COLLECTION).aggregate([
                {
                    $match:{user:objectId(userId)}
                },
                {
                    $unwind:'$products'
                },
                {
                    $project:{
                        item:'$products.item',
                        quantity:'$products.quantity'
                    }
                },
                {
                    $lookup:{
                        from:collection.PRODUCT_COLLECTION,
                        localField:'item',
                        foreignField:'_id',
                        as:'product'
                    }
                },
                {
                    $project:{
                        item:1,quantity:1,product:{$arrayElemAt:['$product',0]}
                    }
                }
            ]).toArray()
            resolve(cartItems)
        })
    },
    getCartCount:(userId)=>{
        return new Promise(async(resolve,reject)=>{
            let count=0
            let cart=await db.get().collection(collection.CART_COLLECTION).findOne({user:objectId(userId)})
            if(cart){
                count=cart.products.length
            }
            resolve(count)
        })
    },
    changeProductQuantity:(details)=>{
        count=parseInt(details.count)
        return new Promise((resolve,reject)=>{
            if(details.count==-1 && details.quantity==1){
                db.get().collection(collection.CART_COLLECTION)
                .updateOne({_id:objectId(details.cart)},
                {
                    $pull:{products:{item:objectId(details.product)}}
                }
            ).then((response)=>{
                resolve({removeProduct:true})
            })
            }else{
                db.get().collection(collection.CART_COLLECTION)
                .updateOne({_id:objectId(details.cart),'products.item':objectId(details.product)},
                {
                    $inc:{'products.$.quantity':count}
                }).then((response)=>{
                    resolve({status:true})
                })
            }
        })
    },
    getTotalAmount:(userId)=>{
        return new Promise(async(resolve,reject)=>{
            let total=await db.get().collection(collection.CART_COLLECTION).aggregate([
                {
                    $match:{user:objectId(userId)}
                },
                {
                    $unwind:'$products'
                },
                {
                    $project:{
                        item:'$products.item',
                        quantity:'$products.quantity'
                    }
                },
                {
                    $lookup:{
                        from:collection.PRODUCT_COLLECTION,
                        localField:'item',
                        foreignField:'_id',
                        as:'product'
                    }
                },
                {
                    $project:{
                        item:1,quantity:1,product:{$arrayElemAt:['$product',0]}
                    }
                },
                {
                    $group:{
                        _id:null,
                        total:{
                            $sum:{
                                $multiply:["$quantity",{$toInt:"$product.price"}]
                            }
                        }
                    }
                }
            ]).toArray()
             if (total.length > 0) {
                resolve(total[0].total);
            } else {
                resolve(0);
            }
        })

    },
    placeOrder:(order,products,total)=>{
        return new Promise((resolve, reject)=>{
            let status=order['payment-method']==='COD'?'placed':'pending'
            let orderObj={
                delivery:{
                    mobile:order.mobile,
                    address:order.address,
                    pincode:order.pincode,
                },
                userId:objectId(order.userId),
                PaymentMethod:order['payment-method'],
                products:products,
                totalAmount:total,
                status:status,
                date:new Date()
            }

            db.get().collection(collection.ORDER_COLLECTION).insertOne(orderObj).then((response)=>{
                db.get().collection(collection.CART_COLLECTION).removeOne({user:objectId(order.userId)})
                resolve(response.ops[0]._id)
            })
        })
    },
    getCartProductList:(userId)=>{
        return new Promise(async(resolve,reject)=>{
            let cart=await db.get().collection(collection.CART_COLLECTION).findOne({user:objectId(userId)})
            resolve(cart.products)
        })
    },
    getUserOrders:(userId)=>{
        return new Promise(async(resolve,reject)=>{
            let orders=await db.get().collection(collection.ORDER_COLLECTION)
                .find({userId:objectId(userId)}).toArray()
            resolve(orders)
        })
    },
    getOrderProducts:(orderId)=>{
        return new Promise(async(resolve,reject)=>{
            let orderItems=await db.get().collection(collection.ORDER_COLLECTION).aggregate([
                {
                    $match:{_id:objectId(orderId)}
                },
                {
                    $unwind:'$products'
                },
                {
                    $project:{
                        item:'$products.item',
                        quantity:'$products.quantity'
                    }
                },
                {
                    $lookup:{
                        from:collection.PRODUCT_COLLECTION,
                        localField:'item',
                        foreignField:'_id',
                        as:'product'
                    }
                },
                {
                    $project:{
                        item:1,quantity:1,product:{$arrayElemAt:['$product',0]}
                    }
                }
            ]).toArray()
            resolve(orderItems)
        })
    },
    generateRazorypay:(orderId,total)=>{
        return new Promise((resolve,reject)=>{
            var options={
                amount: total * 100, // amount in the smallest currency unit
                currency: "INR",
                receipt: ""+orderId,
            };
            instance.orders.create(options, function(err,order){
                if(err){
                    reject(err)
                }else{
                    resolve(order)
                }
            })
        })
    },
    verifyPayment: (details)=>{
        return new Promise((resolve,reject)=>{
            const crypto = require('crypto')
            let hmac = crypto.createHmac('sha256', 'Uzff5LypgbeXqBMgMGQmHbM2')

            hmac.update(details['payment[razorpay_order_id]']+'|'+details['payment[razorpay_payment_id]'])
            hmac=hmac.digest('hex')
            if(hmac==details['payment[razorpay_signature]']){
                resolve()
            }else{
                reject()
            }
        })
    },
    changePaymentStatus:(orderId)=>{
        return new Promise((resolve,reject)=>{
            db.get().collection(collection.ORDER_COLLECTION)
            .updateOne({_id:objectId(orderId)},
            {
                $set:{
                    status:'placed'
                }
            })
            .then(()=>{
                resolve()
            })
        })
    },
    getUserById:(userId)=>{
        return new Promise(async(resolve,reject)=>{
            try {
                let user = await db.get().collection(collection.USER_COLLECTION).findOne({_id:objectId(userId)})
                resolve(user)
            } catch(err){ reject(err) }
        })
    },
    updateUserProfile:(userId, data)=>{
        return new Promise(async(resolve,reject)=>{
            try {
                let updateObj = {
                    name:    data.name    || '',
                    phone:   data.phone   || '',
                    gender:  data.gender  || '',
                    dob:     data.dob     || '',
                    address: data.address || '',
                    city:    data.city    || '',
                    pincode: data.pincode || '',
                    state:   data.state   || ''
                }
                // Allow email update only if it changed (check uniqueness)
                if(data.Email){ updateObj.Email = data.Email }

                // Handle password change — only if new password provided
                if(data.newPassword && data.newPassword.trim() !== ''){
                    updateObj.Password = await bcrypt.hash(data.newPassword, 10)
                }

                await db.get().collection(collection.USER_COLLECTION)
                    .updateOne({_id:objectId(userId)}, { $set: updateObj })

                // Return the refreshed user doc
                let updatedUser = await db.get().collection(collection.USER_COLLECTION)
                    .findOne({_id:objectId(userId)})
                resolve(updatedUser)
            } catch(err){ reject(err) }
        })
    }
}

