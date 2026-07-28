var db=require('../config/db')
var collection=require('../config/db_collections')
var objectId=require('mongodb').ObjectId

module.exports={
    addProduct:(product,callback)=>{
        db.get().collection(collection.PRODUCT_COLLECTION).insertOne(product).then((data)=>{
            callback(data.ops[0]._id)
        })
    },
    getAllProducts:()=>{
        return new Promise(async(resolve,reject)=>{
            let products=await db.get().collection(collection.PRODUCT_COLLECTION).find().toArray()
            resolve(products)
        })
    },
    getAllCategories:()=>{
        return new Promise(async(resolve,reject)=>{
            let categories=await db.get().collection(collection.PRODUCT_COLLECTION).distinct('category')
            // Filter out empty/null values and sort alphabetically
            categories=categories.filter(c=>c&&c.trim()!=='').sort()
            resolve(categories)
        })
    },
    getProductsByCategory:(category)=>{
        return new Promise(async(resolve,reject)=>{
            let products=await db.get().collection(collection.PRODUCT_COLLECTION)
                .find({category:{$regex:new RegExp('^'+category+'$','i')}}).toArray()
            resolve(products)
        })
    },
    deleteProduct:(prodId)=>{
        return new Promise((resolve,reject)=>{
            db.get().collection(collection.PRODUCT_COLLECTION).removeOne({_id:objectId(prodId)}).then((response)=>{
                resolve(response)
            })
        })
    },
    getProductDetails:(proId)=>{
        return new Promise((resolve,reject)=>{
            db.get().collection(collection.PRODUCT_COLLECTION).findOne({_id:objectId(proId)}).then((product)=>{
                resolve(product)
            })
        })
    },
    updateProduct:(proId,proDetails)=>{
        return new Promise((resolve,reject)=>{
            db.get().collection(collection.PRODUCT_COLLECTION)
            .updateOne({_id:objectId(proId)},{
                $set:{
                    name:proDetails.name,
                    description:proDetails.description,
                    price:proDetails.price,
                    category:proDetails.category
                }
            }).then((response)=>{
                resolve(response)
            })
        })
    },
    searchProducts:(query)=>{
        return new Promise(async(resolve,reject)=>{
            try {
                const regex = new RegExp(query, 'i')
                let products = await db.get().collection(collection.PRODUCT_COLLECTION).find({
                    $or:[
                        { name:        { $regex: regex } },
                        { description: { $regex: regex } },
                        { category:    { $regex: regex } }
                    ]
                }).limit(8).toArray()
                resolve(products)
            } catch(err) {
                reject(err)
            }
        })
    }
}