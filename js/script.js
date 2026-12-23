const startDesigningBtn = document.getElementById("start-designing");

const collectionsSection = document.getElementById("collections");

// add click event
startDesigningBtn.addEventListener("click", function() 
{
    collectionsSection.scrollIntoView(
        {
            behavior:"smooth"
        });
});

//Select the CTA button(call to action button)
const ctaButton = document.getElementById("cta-start-designing");


//Add click event
ctaButton.addEventListener("click", function()
{
    collectionsSection.scrollIntoView({
        behavior:"smooth"
    });
});

//store the selected product
let selectedProduct = "";

//select all customize buttons
const customizeButtons = document.querySelectorAll(".customize-btn");

customizeButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const selectedProduct = button.dataset.product;

        sessionStorage.setItem("selectedProduct", selectedProduct);

        window.location.href = "customize.html";

    });

});