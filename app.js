require('dotenv').config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var userRouter = require('./routes/user');
var adminRouter = require('./routes/admin');
var hbs = require('express-handlebars')
var fileUpload = require('express-fileupload');
var db = require('./config/db')
var session = require('express-session')
var nocache = require('nocache')

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');
app.engine('hbs', hbs.engine({
  extname: 'hbs',
  defaultLayout: 'layout',
  layoutsDir: __dirname + '/views/layout',
  partialsDir: __dirname + '/views/partials',
  helpers: {
    formatDate: function (date) {
      if (!date) return '';
      return new Date(date).toLocaleString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    },
    eq: function (v1, v2) {
      return v1 === v2;
    },
    isActive: function (activeCategory, category) {
      // Returns ' cat-pill--active' (with leading space) if they match, else ''
      if (!activeCategory || !category) return '';
      return activeCategory.toLowerCase() === category.toLowerCase() ? ' cat-pill--active' : '';
    },
    catIcon: function (category) {
      if (!category) return 'ph-tag';
      const map = {
        'mobile': 'ph-device-mobile',
        'mobiles': 'ph-device-mobile',
        'smartphone': 'ph-device-mobile',
        'smartphones': 'ph-device-mobile',
        'phone': 'ph-phone',
        'laptop': 'ph-laptop',
        'laptops': 'ph-laptop',
        'computer': 'ph-desktop',
        'computers': 'ph-desktop',
        'electronics': 'ph-cpu',
        'electronic': 'ph-cpu',
        'fashion': 'ph-t-shirt',
        'clothing': 'ph-t-shirt',
        'clothes': 'ph-t-shirt',
        'shoes': 'ph-sneaker',
        'footwear': 'ph-sneaker',
        'accessories': 'ph-watch',
        'watch': 'ph-watch',
        'watches': 'ph-watch',
        'headphones': 'ph-headphones',
        'audio': 'ph-headphones',
        'camera': 'ph-camera',
        'cameras': 'ph-camera',
        'tablet': 'ph-device-tablet',
        'tablets': 'ph-device-tablet',
        'tv': 'ph-television',
        'television': 'ph-television',
        'gaming': 'ph-game-controller',
        'games': 'ph-game-controller',
        'sports': 'ph-soccer-ball',
        'books': 'ph-books',
        'book': 'ph-book-open',
        'food': 'ph-fork-knife',
        'grocery': 'ph-shopping-cart',
        'furniture': 'ph-armchair',
        'home': 'ph-house',
        'beauty': 'ph-paint-brush',
        'health': 'ph-heartbeat',
        'toys': 'ph-game-controller',
        'bag': 'ph-bag',
        'bags': 'ph-bag',
      };
      return map[category.toLowerCase()] || 'ph-tag';
    }
  }
}))

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(nocache())

app.use(fileUpload());
app.use(session({
  secret: process.env.SESSION_SECRET || 'Key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 600000 }
}))

// DB readiness gate — holds requests until MongoDB connects, or rejects with 503
var dbReady = false;
var dbError = null;

db.connect((err) => {
  if (err) {
    console.error("CRITICAL: MongoDB Connection Error:", err);
    dbError = err;
    process.exit(1);
  }
  console.log("MongoDB connected successfully!");
  dbReady = true;
});

app.use(function (req, res, next) {
  if (dbReady) return next();
  if (dbError) return res.status(503).send('Database connection failed. Please try again later.');

  // DB is still connecting — poll briefly before giving up
  var waited = 0;
  var interval = setInterval(function () {
    waited += 100;
    if (dbReady) {
      clearInterval(interval);
      return next();
    }
    if (dbError || waited >= 10000) {
      clearInterval(interval);
      return res.status(503).send('Database connection failed. Please try again later.');
    }
  }, 100);
});

app.use('/', userRouter);
app.use('/admin', adminRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
