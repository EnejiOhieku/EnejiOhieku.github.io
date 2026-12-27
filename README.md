# Eneji Ohieku's portfolio

The source of [enejiohieku.github.io](https://enejiohieku.github.io). It is a Jekyll site, and GitHub Pages builds it whenever `main` changes.

## Change the text

| What | Where |
| --- | --- |
| Home page | `index.html` |
| A project | its file in `_projects/`. Copy one to add a project. |
| Experience, awards, skills and the whole resume | `_data/resume.yml` |
| Names in the robot's parts list, and what each block of the board does | `_data/robot_parts.yml`, `_data/board.yml` |
| Links, email, contact form | `_config.yml` |
| Colours and layout | `assets/css/site.css` |

In a project file, `show` says where the project appears on the home page: `own` has its own section written in `index.html`, `feature` is one of the pictures, `index` is the list. `rank` sets the order.

## See it on your computer

```sh
bundle install
bundle exec jekyll serve
```

## Make the resume PDF again

The home page and the PDF both read `_data/resume.yml`. After changing it, with [Playwright](https://playwright.dev) installed:

```sh
bundle exec jekyll build
node tools/pictures.cjs _site resume
```

Leave out `resume` to also retake the still pictures of the 3D models and the sharing picture. Without Playwright, open `/resume/` in Chrome and print it to `assets/resume/Eneji-Ohieku-Resume.pdf`.

## The 3D viewers

`viewer/` holds the source, and `assets/js/viewer/` the built files that the site loads. After changing the source:

```sh
cd viewer && npm install && npm run build
TARSUS=/path/to/tarsus npm test     # compares the walk and gestures with Tarsus's own Python code
```

When the robot or board design changes, make the models again from a Tarsus checkout, then shrink them:

```sh
python3 tools/build_robot.py /path/to/tarsus robot.glb
python3 tools/build_board.py /path/to/tarsus board/
npx @gltf-transform/cli weld robot.glb robot.glb
npx @gltf-transform/cli simplify robot.glb robot.glb --ratio 0.35 --error 0.0025    # board: 0.6 and 0.0006
npx @gltf-transform/cli meshopt robot.glb robot.glb --level high
```

Put the results in `assets/models/tarsus/`.

## Credits

3D with [three.js](https://threejs.org) (MIT). Type is [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font License). An earlier version of this site used the free-to-engineer template by Lowinertia.
