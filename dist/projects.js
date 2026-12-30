const works=[
['trinity','Trinity Bathhouse','Dallas, TX','Fall 2026','tower','ARCH 205 · Team of four',
'The trail continues under the building.',
'We raised the bathhouse above the Trinity River trail so walkers could rest in the shade without entering the baths. From that open ground floor, red stairs trace a route toward increasingly private spaces.',
'I designed the entrance and interior circulation, drew the ground, first, second, third and fifth floor plans, the perspective drawing and the bubble diagram and laid out all three presentation boards. I developed the building form with Joshua Lopez, Angel Segura and Ailene Del Cid. My teammates drew the longitudinal and transverse sections on Board 02.',
'front:Section model / pool levels|stairs:Approach to the stair|shade:Shaded ground floor|site:Model in context|bubble:Vertical circulation|walk:Entry perspective'],
['baths','Comparative Analysis','Panticosa, Spain','Fall 2026','hybrid','ARCH 205 · Team of four',
'Four bathhouses in one model.',
'I studied Termas de Tiberio by Moneo Brock. Its ribbon walls follow the hillside and draw light into the baths. Our team combined four different precedents in one stacked model.',
'I translated the ribbon walls into the second level and drew the solids and voids study. Joshua Lopez, Ailene Del Cid and Angel Segura designed levels one, three and four respectively.',
'apart:Physical model / opened|void:Inside the shared model|ribbon:Termas de Tiberio / site section|solid:Solids and voids / Hailey Jung'],
['cube','Digital Intensive','College Station, TX','Fall 2026','cube','ARCH 205 · Form study',
'Three floors turn around a fixed core.',
'Ailene Del Cid and I developed a shared system for a cube with three independently rotating levels. My version uses scalloped cuts to change how the edges line up as the floors turn.',
'I modeled the rotating plates in Rhino and built a physical prototype. Colored panels mark the initial orientation of each face.',
'cubereal:Physical prototype|core:Exploded assembly|form:Rotation study|cubeplan:First and second floor plans|cube-section:Section and elevation'],
['residence','Small-Scale Residence','Bryan, TX','Spring 2026','house','ARCH 106 · Individual',
'A quiet room above Main Street.',
'I placed the rooms for eating and gathering at street level, the bedroom one floor up and a retreat at the top. A curved window borrows a detail from my study of Hantz House. It opens a view around the corner of a thick limestone wall.',
'I designed the house, modeled the envelope and studied how timber shades and louvers change the light entering the rooms.',
'corner:Street elevation / perspective|inside:Corner window|arch:Arched opening and louvers|assembly:Building assembly|wall:Exterior wall layers'],
['hantz','Hantz House','Fayetteville, AR','Spring 2026','hantz','ARCH 106 · Precedent study',
'Where does the wall end?',
'I used a digital reconstruction to study how glazing carries a view across a corner. Separating the roof, enclosing walls and glass made it easier to see where daylight could reach the interior.',
'My study includes a digital model, architectural drawings and a daylight diagram. I returned to the corner window in my design for a house in Bryan.',
'light:Natural light and openings|room:Interior view'],
['chemistry','Chemistry Building','College Station, TX','Spring 2026','chem','ARCH 106 · Precedent study',
'Light at the top of the stair.',
'I followed the staircase from its entrance to the upper landing, comparing the section with a model of the light falling down the stairwell.',
'I drew the stair and lobby in plan and section, then studied the materials and the view from the landing.',
'entry:Stair landing|chem-plan:Stair and lobby floor plan|cut:Stair section|material:Material analysis'],
['studio','Studio Renovation','College Station, TX','ARCH 212','research','Research · Team of three',
'Where can students focus?',
'Our team surveyed 17 first-year architecture students about comfort, concentration and productivity in their studio. We proposed separate areas for quiet work and group discussion, with movable partitions and changes to lighting.',
'With Soren Petersen and Andrea Morales, I studied student feedback and helped develop a proposed layout. The poster compares the existing studio with our proposal.',
'research:Research poster / open for details']
];
const profile={"bio":"I’m an architecture student in College Station, Texas. I use drawings and physical models to study how people move through buildings, from a trail beneath a bathhouse to a stair inside a narrow home.","availability":"I'm seeking architecture internships for summer and fall 2027.","credentials":"B.S. in Architecture · Expected 2029\nRhino 8, SketchUp, Illustrator, InDesign, Bambu Studio\nEnglish and Korean"};
works.find(w=>w[0]==='residence')[10]='Design one to three homes on a 25 × 50 ft lot in Downtown North, Bryan. Each unit must provide 1,000–2,000 sq ft, with 1,000–4,000 gross sq ft indoors overall. The footprint ranges from 15 × 30 to 15 × 40 ft. Fit two to six levels within 48 ft total, up to 36 ft above grade and 12 ft below.';
const positions={title:1,city:2,year:3,info:5,headline:6,text:7,role:8,brief:10};

const mediaURL=key=>'/api/content?media='+encodeURIComponent(key);
const originalModels={trinity:1,residence:2,hantz:3,baths:4,cube:5};
