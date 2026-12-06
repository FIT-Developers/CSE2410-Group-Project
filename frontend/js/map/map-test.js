import './../test.js'

it("Pin should be created with correct color, iconName, and id", function() {
    let pin = createCustomPin("#ffffff", "mail.svg", 0); 
    console.log(pin); 
    assert(pin.options.className == 'custom-pin');
    assert(pin.options.id == '0');
    assert(pin.options.color == '#ffffff');
    assert(pin.options)

});

//This is going to put a marker somewhere and verify that it was done correctly. Unfinished. 
it("Marker should be created at the botanical garden with mail icon", function() {
    var marker = L.marker([28.067166785453676, -80.62256072836838], { icon: createCustomPin("#ffffff", "mail.svg", 0) }).addTo(map);
    console.log(marker); 
});