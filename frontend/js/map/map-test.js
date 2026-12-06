import './../test.js'




//UNIT TESTS
it("createCustomPin should create a pin created with correct iconName and id", function() {
    let pin = createCustomPin("#ffffff", "mail.svg", 0);    
    assert(pin.options.className == 'custom-pin');
    assert(pin.options.id == '0');
    assert(pin.options)

});


it("Marker should be created at the botanical garden with mail icon", function() {
    var marker = L.marker([28.067166785453676, -80.62256072836838], { icon: createCustomPin("#ffffff", "mail.svg", 0) }).addTo(map);
    assert(map.hasLayer(marker)); 
});

it("Make sure that calculateRoute constructs a nonzero or negative weight route that has coordinates given test graph data", function() {
    const graph = {
        nodes: [
            { id: "1", lat: 28.000, lng: -80.000},
            { id: "2", lat: 28.001, lng: -80.000}
        ],

        adjacencyList: {
            "1" : [
                {node: "2", weight: 100, distance: 200}
            ],
            "2" : [
                {node: "1", weight: 100, distance: 200}
            ]
        }
    }

    const route = calculateRoute(29, 81, 28.000, -80.000, graph); 
    console.log(route); 
    assert(route.miles >= 0); 
    assert(route.minutes >= 0);
    assert(route.path.length >= 0); 

});

it("changeWeatherIcon should update the weather when API supplies a weather change", function() {
    changeWeatherIcon(0); 
    const firstWeatherValue = document.getElementById("weather-icon").src;
    changeWeatherIcon(95); 
    const secondWeatherValue = document.getElementById("weather-icon").src;
    assert(firstWeatherValue != secondWeatherValue);

});







//INTEGRATION TESTS
it("Select building and verify routing can get a route there and display it", function() {

    //Grab a building marker to test
    var marker = map._layers[96];

    //Calculate a route and make sure it's elements are nonzero
    var route = calculateRoute(28.058815957162444,-80.62467481158774, marker.getLatLng().lat, marker.getLatLng().lng, graphData);
    assert(route.miles >= 0);
    assert(route.minutes >= 0); 
    assert(route.path.length >= 0);

    //Ensure route starts from our specified starting position
    assert(route.path[0][0] == 28.058815957162444);
    assert(route.path[0][1] == -80.62467481158774);
    console.log(route); 

    //Make sure route ends within 20 yards of our target marker (since routes only go up to a building)
    var endIndex = route.path.length - 1; 
    assert(route.path[endIndex][0] - marker.getLatLng().lat <= 0.000165);
    assert(route.path[endIndex][1] - marker.getLatLng().lng <= 0.000187);

    //Checks to make sure the polyline was at least drawn on the map
    const renderedPath = L.polyline(route.path, {
        color: "red",
        weight: 6
    }).addTo(map);
    assert(map.hasLayer(renderedPath));

});

//END-TO-END

//One end-to-end test - NEEDS USER LOCATION TO WORK
//Uses some methods from https://stackoverflow.com/questions/48049901/how-to-find-a-marker-using-map-eachlayer-of-leaflet
//(Specifically iterating through all elements using map.EachLayer)
it("Test various map functionality and intercommunication", function(){

    //Make sure the map is actually there (this seems stupid)
    assert(map != null); 

    //name, day, start, end, loc, room, color
    localStorage.setItem("myClasses", JSON.stringify([
        {
            name: "Science",
            day: "Mon",
            start: "1:00 PM",
            end: "3:00 PM", 
            loc: "Crawford",
            room: "121",
            color: "red"
        }
    ]));

    const test_locations = [
        {
        "id": "Crawford",
        "tooltip": "Crawford Building",
        "lat": 28.064409,
        "lng": -80.623984,
        "color": "#c5a336",
        "icon": "grad_cap.svg",
        "type": "Facility",
        "img1": "./assets/images/Crawford-img1.jpg",
        "img2":"./assets/images/Crawford-img2.jpg",
        "web":""
        }
    ]

    const routesBefore = [];

    map.eachLayer(layer => {
        if (layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
            routesBefore.push(layer);
        }
    });

    showClassRoutes(test_locations);

    const routesAfter = [];

    map.eachLayer(layer => {
        if (layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
            routesAfter.push(layer);
        }
    });

    assert(routesBefore != routesAfter); 

});

