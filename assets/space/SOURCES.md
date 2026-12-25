# Scientific space-view assets

## Earth

- Runtime derivative: `nasa-earth-globe-sprite.webp`
- Source: NASA Goddard Space Flight Center, Scientific Visualization Studio, *Blue Marble — A Seamless Image Mosaic of the Earth*, visualization 2915.
- Source URL: https://svs.gsfc.nasa.gov/2915/
- Direct NASA asset: https://svs.gsfc.nasa.gov/vis/a000000/a002900/a002915/bluemarble-1024.png
- Credit: NASA/GSFC Scientific Visualization Studio; Blue Marble data courtesy Reto Stöckli, NASA/GSFC and NASA Earth Observatory.

## Moon

- Runtime derivative: `nasa-moon-globe-sprite.webp`
- Source: NASA Goddard Space Flight Center, Scientific Visualization Studio, *CGI Moon Kit*, visualization 4720.
- Source URL: https://svs.gsfc.nasa.gov/4720/
- Direct NASA asset: https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg
- Data basis: Lunar Reconnaissance Orbiter Camera Wide Angle Camera mosaic with polar data derived from LRO laser-altimeter albedo data.
- Credit: NASA/Goddard/Scientific Visualization Studio; Ernie Wright; LROC and LOLA instrument teams.

## Earth cloud layer

- File: `nasa-earth-cloud-sprite.webp`.
- Source: NASA/GSFC Scientific Visualization Studio 3615, *Equirectangular Projected Earth for “LARGEST”*.
- Source page: https://svs.gsfc.nasa.gov/3615/
- Inputs: NASA cloudy Earth composite `flat_earth03.jpg` and matching clear-surface image `earth_noClouds.0330.jpg`.
- Dataset basis: Blue Marble Next Generation plus the Climate Prediction Center global cloud composite dated 1 July 2007.
- The local alpha cloud layer was derived from the positive luminance difference between the matched cloudy and clear NASA images, then converted to the same 72-frame orthographic projection as Earth.
- Clouds rotate with UTC Earth angle plus a small independent 0.035-radian-per-mission-day drift. This drift communicates atmospheric motion and is not presented as historical cloud reanalysis for 14 July 2023.

## Orthographic globe sprites

- Files: `nasa-earth-globe-sprite.webp`, `nasa-moon-globe-sprite.webp`.
- Locally generated from the NASA Blue Marble and NASA LROC maps listed above.
- Each sprite contains 72 unlit orthographic globe projections at 5° longitude intervals with transparent limbs.
- Runtime interpolation between adjacent frames gives continuous rotation without displaying a flat equirectangular map inside a circular mask.
- Illumination is intentionally not baked into the sprites; the simulation computes a per-pixel Lambert mask from the current JPL Sun direction for both Earth and Moon.
- These are derived presentation assets; no new surface data was introduced.

## Chandrayaan-3 landing terrain

- File: `nasa-lro-chandrayaan3-landing-site.png`.
- Source: NASA, *NASA’s LRO Observes Chandrayaan-3 Landing Site*.
- Source page: https://www.nasa.gov/image-article/nasas-lro-observes-chandrayaan-3-landing-site/
- Original image: LROC frame M1447750764LR, 1,738 metres wide.
- Credit: NASA’s Goddard Space Flight Center / Arizona State University.
- The simulation uses the image as a perspective-projected terrain plate during final descent. It is real post-landing orbital imagery, not a reconstruction of Vikram's onboard camera feed.

## Sun and planets

- Ephemeris method: NASA/JPL Solar System Dynamics, *Approximate Positions of the Planets*.
- Source URL: https://ssd.jpl.nasa.gov/planets/approx_pos.html
- Elements: Table 1, mean ecliptic and equinox of J2000, valid 1800–2050.
- Implementation: secular Keplerian elements, Newton solution of Kepler's equation, heliocentric-to-geocentric subtraction and J2000 ecliptic-to-equatorial rotation using 23.43928° obliquity.
- The Sun is the inverse Earth heliocentric vector; planet directions are planet heliocentric position minus Earth heliocentric position.
- These are JPL's lower-accuracy planning formulae, not full Horizons integrations. They are appropriate for determining whether a body is inside the 72°–160° camera field, but are not represented as precision navigation data.

## Stars

- File: `yale-bright-stars.js`
- Catalogue: Yale Bright Star Catalog, version 5, J2000 positions.
- Conversion source: https://github.com/brettonw/YaleBrightStarCatalog
- Input used: https://brettonw.github.io/YaleBrightStarCatalog/bsc5-short.json
- Local subset: 5,080 records with visual magnitude V ≤ 6.0. Each record contains a precomputed J2000 unit vector, visual magnitude and approximate colour temperature.
- Star positions and magnitudes are factual catalogue data. The local generated JavaScript contains no catalogue application code.

## Workspace retention

The downloaded equirectangular Earth and Moon source maps were removed after the verified orthographic runtime sprites were generated. Their official NASA source URLs and credits remain above, so the derivatives are reproducible without retaining redundant local copies.
