function addToCart(proId) {
    $.ajax({
        url: '/add-to-cart/' + proId,
        method: 'get',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        success: (response) => {
            if (response.status) {
                let count = $('#cart-count').html()
                count = parseInt(count) || 0
                count = count + 1
                $("#cart-count").html(count)
                showToast('Added to cart! 🛒', 'success')
            }
        },
        error: (xhr) => {
            if (xhr.status === 401) {
                window.location.href = '/login'
            } else {
                showToast('Something went wrong. Try again.', 'error')
            }
        }
    })
}

function showToast(message, type) {
    // Remove any existing toast
    $('#cart-toast').remove()
    const bg = type === 'success' ? 'var(--success)' : 'var(--danger)'
    const toast = $(`
        <div id="cart-toast" style="
            position: fixed; bottom: 2rem; right: 2rem; z-index: 9999;
            background: ${bg}; color: #000;
            padding: 0.75rem 1.5rem; border-radius: 12px;
            font-weight: 600; font-family: 'Outfit', sans-serif;
            box-shadow: 0 8px 32px rgba(0,0,0,0.4);
            animation: slideInToast 0.3s ease;
        ">${message}</div>
    `)
    $('body').append(toast)
    setTimeout(() => toast.fadeOut(300, () => toast.remove()), 2000)
}

// function changeQuantity(cartId, proId, count, userId) {
//     let quantity = parseInt(document.getElementById(proId).innerHTML)
//     count = parseInt(count)

//     $.ajax({
//         url: '/change-product-quantity',
//         data: {
//             user:userId,
//             cart: cartId,
//             product: proId,
//             count: count,
//             quantity: quantity
//         },
//         method: 'post',
//         success: (response) => {
//             if (response.removeProduct) {
//                 alert("Product removed from cart")
//                 location.reload()
//             } else {
//                 document.getElementById(proId).innerHTML = quantity + count
//                 document.getElementById('total').innerHTML = response.total
//             }
//         }
//     })
// }