// -----STUDY AREA-----  //

var studyArea = geometry.buffer(3000);
Map.addLayer(studyArea, {color: 'black'}, 'Study Area');
Map.centerObject(studyArea, 10);

// export study area
Export.image.toDrive({
  image: ee.Image().paint(studyArea, 1),
  description: 'study_area',
  region: studyArea,
  scale: 30,
  maxPixels: 1e10
});


// ----DEM data---- \\

// import dem data
var dem = ee.Image("NASA/NASADEM_HGT/001").select('elevation').clip(studyArea);

// print to console min and max elevation
print('DEM stats:', dem.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e9
}));

// dem visualize
Map.addLayer(dem, {
  min: 2483,
  max: 5437,
  palette: ['green', 'yellow', 'orange', 'brown', 'white']
}, 'DEM');

Export.image.toDrive({
  image: dem,
  description: 'Altitude_map',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});

// slope visualize and extract map

var slope = ee.Terrain.slope(dem);

//print min and max slope in console
print('Slope stats:', slope.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e9
}));

//slope visualize
Map.addLayer(slope, {
  min: 0,
  max: 80,
  palette: ['white', 'yellow', 'orange', 'red', 'darkred']
}, 'Slope');

//slope map extract
Export.image.toDrive({
  image: slope.clip(studyArea),
  description: 'Slope_map',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});


// ========= ASPECT =========
var aspect = ee.Terrain.aspect(dem);
Map.addLayer(aspect, {
  min: 0,
  max: 360,
  palette: ['blue', 'green', 'yellow', 'orange', 'red', 'purple', 'blue']
}, 'Aspect');

Export.image.toDrive({
  image: aspect.clip(studyArea),
  description: 'Aspect_map',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});



// ========= DISTANCE TO STREAMS =========
var streams = ee.Image("WWF/HydroSHEDS/15ACC")
                .gte(1000)
                .clip(studyArea);

var distStreams = streams.fastDistanceTransform()
                        .sqrt()
                        .multiply(ee.Image.pixelArea().sqrt())
                        .clip(studyArea);


Map.addLayer(distStreams, {
  min: 0,
  max: 10803,
  palette: ['navy', 'steelblue', 'mediumseagreen', 'khaki', 'sandybrown']
}, 'Distance to Streams');


// export map
Export.image.toDrive({
  image: distStreams,
  description: 'Distance_to_Streams',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});


// ========= HILLSHADE =========
var hillshade = ee.Terrain.hillshade(dem).clip(studyArea);

Map.addLayer(hillshade, {
  min: 0,
  max: 255,
  palette: ['black', 'grey', 'white']
}, 'Hillshade');

Export.image.toDrive({
  image: hillshade,
  description: 'Hillshade_map',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});


// ========= TWI =========
var flowAcc = ee.Image("WWF/HydroSHEDS/15ACC").clip(studyArea);
var slopeRad = slope.multiply(Math.PI / 180); // convert slope to radians
var twi = flowAcc.log().subtract(slopeRad.tan().log()).clip(studyArea);

print('TWI stats:', twi.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e9
}));

Map.addLayer(twi, {
  min: -1.57,
  max: 12.99,
  palette: ['lightyellow', 'khaki', 'steelblue', 'navy']
}, 'TWI');



// ========= CURVATURE =========
var curvature = dem.convolve(ee.Kernel.laplacian8()).clip(studyArea);

print('Curvature stats:', curvature.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e9
}));

Map.addLayer(curvature, {
  min: -500,
  max: 500,
  palette: ['blue', 'white', 'red']
}, 'Curvature');

Export.image.toDrive({
  image: curvature,
  description: 'Curvature_map',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});


// ========= LULC =========
var lulc = ee.ImageCollection("GOOGLE/DYNAMICWORLD/V1")
            .filterDate('2022-01-01', '2022-12-31')
            .filterBounds(studyArea)
            .select('label')
            .mode()
            .clip(studyArea);

Map.addLayer(lulc, {
  min: 0,
  max: 8,
  palette: ['419BDF', '397D49', '88B053', '7A87C6', 'E49635', 'DFC35A', 'C4281B', 'A59B8F', 'B39FE1']
}, 'LULC');

Export.image.toDrive({
  image: lulc,
  description: 'LULC_map',
  region: studyArea,
  scale: 10,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});


// ========= NDVI =========
var ndvi = ee.ImageCollection("LANDSAT/LC08/C02/T1_L2")
            .filterDate('2022-01-01', '2022-12-31')
            .filterBounds(studyArea)
            .median()
            .normalizedDifference(['SR_B5', 'SR_B4'])
            .clip(studyArea);
             
print('NDVI stats:', ndvi.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e9
}));

Map.addLayer(ndvi, {
  min: -0.16,
  max: 0.44,
  palette: ['brown', 'yellow', 'lightgreen', 'darkgreen']
}, 'NDVI');

Export.image.toDrive({
  image: ndvi,
  description: 'NDVI_map',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});


// ========= RAINFALL =========
var rainfall = ee.ImageCollection("UCSB-CHG/CHIRPS/PENTAD")
                .filterDate('2015-01-01', '2022-12-31')
                .filterBounds(studyArea)
                .mean()
                .multiply(73)
                .clip(studyArea);

print('Rainfall stats:', rainfall.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e9
}));

Map.addLayer(rainfall, {
  min: 497,
  max: 789,
  palette: ['blue', 'lightblue', 'lightyellow', 'orange', 'red']
}, 'Rainfall');

Export.image.toDrive({
  image: rainfall,
  description: 'Rainfall_map',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});



// ========= DISTANCE TO ROADS =========
var roads = ee.FeatureCollection("projects/splendid-planet-447708-u5/assets/roads")
              .filterBounds(studyArea);
var roadsRaster = ee.Image().paint(roads, 1).clip(studyArea);

var distRoads = roadsRaster.fastDistanceTransform()
                            .sqrt()
                            .multiply(ee.Image.pixelArea().sqrt())
                            .clip(studyArea);

print('Distance to Roads stats:', distRoads.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e9
}));

Map.addLayer(distRoads, {
  min: 0,
  max: 9013,
  palette: ['red', 'orange', 'yellow', 'lightgreen', 'darkgreen']
}, 'Distance to Roads');
Export.image.toDrive({
  image: distRoads,
  description: 'Distance_to_Roads',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});

// ----LOADING LS POINTS INTO THE MAP--------

var landslidePoints = ee.FeatureCollection('projects/splendid-planet-447708-u5/assets/Presence');

// Verify it loaded correctly
print('Landslide points count:', landslidePoints.size());
Map.addLayer(landslidePoints, {color: 'red'}, 'Landslide Presence Points');

// Genrating and loading absence points into the map

var absencePoints = ee.FeatureCollection.randomPoints({
  region: studyArea,
  points: 57,
  seed: 42
});

Map.addLayer(absencePoints, {color: 'blue'}, 'Absence Points');
print('Absence points count:', absencePoints.size());

// Merge presence and absence points

var presence = landslidePoints.map(function(f) {
  return f.set('landslide', 1);
});

var absence = absencePoints.map(function(f) {
  return f.set('landslide', 0);
});

var inventory = presence.merge(absence);
print('Total inventory points:', inventory.size());


// We are stacking all 9 conditioning factors into a single multi-band image.
// Think of it like a table where each pixel has 9 values — one per factor.
var factors = ee.Image.cat([
  dem,        // Elevation
  slope,      // Slope angle
  aspect,     // Slope direction
  curvature,  // Surface curvature
  lulc,       // Land use/land cover
  ndvi,       // Vegetation index
  rainfall,   // Annual rainfall
  distStreams, // Distance to streams
  distRoads   // Distance to roads
]);

// Now we go to each of our 114 points (57 presence + 57 absence)
// and read the value of all 9 factors at that exact location.
// The result is a table — 114 rows, 9 factor columns + 1 landslide column (0 or 1).
// This table is what Random Forest will learn from.
var training = factors.sampleRegions({
  collection: inventory,    // Our 114 points
  properties: ['landslide'], // Keep the 0/1 label
  scale: 30,                // Match your 30m resolution
  tileScale: 4              // Helps avoid memory errors
});

print('Training samples:', training.size());


// Train Random Forest classifier
var classifier = ee.Classifier.smileRandomForest(100)
  .train({
    features: training,
    classProperty: 'landslide',
    inputProperties: factors.bandNames()
  });

// Get probability output (continuous 0-1) instead of binary
var susceptibility = factors
  .classify(classifier.setOutputMode('PROBABILITY'))
  .clip(studyArea);

// Visualize with 5-color ramp
Map.addLayer(susceptibility, {
  min: 0,
  max: 1,
  palette: ['lightblue', 'yellow', 'limegreen', 'blue', 'red']
}, 'Landslide Susceptibility');

print('Susceptibility map generated');

Export.image.toDrive({
  image: susceptibility,
  description: 'Landslide_Susceptibility_Map',
  region: studyArea,
  scale: 30,
  crs: 'EPSG:4326',
  maxPixels: 1e10
});


// Split inventory into 80% train, 20% test
var withRandom = inventory.randomColumn('random', 42);
var trainSet = withRandom.filter(ee.Filter.lt('random', 0.8));
var testSet = withRandom.filter(ee.Filter.gte('random', 0.8));

// Train on 80%
var classifierTest = ee.Classifier.smileRandomForest(100)
  .train({
    features: factors.sampleRegions({
      collection: trainSet,
      properties: ['landslide'],
      scale: 30,
      tileScale: 4
    }),
    classProperty: 'landslide',
    inputProperties: factors.bandNames()
  });

// Test on 20%
var testSampled = factors.sampleRegions({
  collection: testSet,
  properties: ['landslide'],
  scale: 30,
  tileScale: 4
});

var tested = testSampled.classify(classifierTest);

// Confusion matrix
var confMatrix = tested.errorMatrix('landslide', 'classification');
print('Confusion Matrix:', confMatrix);
print('Overall Accuracy:', confMatrix.accuracy());
print('Kappa Coefficient:', confMatrix.kappa());


// ------ AREA ANALYSIS BREAKDOWN ------- //

var classified = susceptibility.expression(
  "(b(0) <= 0.2) ? 1 : (b(0) <= 0.4) ? 2 : (b(0) <= 0.6) ? 3 : (b(0) <= 0.8) ? 4 : 5"
);

var areaImage = ee.Image.pixelArea().addBands(classified.rename('zone'));

var areaStats = areaImage.reduceRegion({
  reducer: ee.Reducer.sum().group({
    groupField: 1,
    groupName: 'zone'
  }),
  geometry: studyArea,
  scale: 30,
  maxPixels: 1e9
});

print('Area by zone (sq meters):', areaStats);

// -- Feature Importance  ---
var importance = classifier.explain();
print('Feature Importance:', importance);