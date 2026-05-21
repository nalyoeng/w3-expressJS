// server.js
import express from "express";
import courses from "./course.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({extend: true}));
app.use(logged);

function logged(req, res, next){
    console.log({
        'method': req.method,
        'path': req.path,
        'query': req.query,
        'timestamp': new Date().toISOString()
    });
    next();
}

function validateQuery(req, res, next){
    const {minCredits, maxCredits} = req.query;

    if((minCredits && isNaN(parseInt(minCredits))) || 
    (maxCredits && isNaN(parseInt(maxCredits)))){
        return res.status(400).json({error: "minCredits and maxCredits must be valid integers"});
    }

    if(minCredits && maxCredits && parseInt(minCredits) > parseInt(maxCredits)){
        return res.status(400).json({error: "minCredits cannot be greater than maxCredits"});
    }

    console.log({
        'minCredits': req.minCredits,
        'maxCredits': req.maxCredits
    });
    next();
}

// Route: GET /departments/:dept/courses
app.get('/departments/:dept/courses', validateQuery, (req, res) => {
    const { dept } = req.params;
    const { level, minCredits, maxCredits, semester, instructor } = req.query;
  
    let filteredCourses = courses.filter(course => course.department === dept);
    if (level) {
        filteredCourses = filteredCourses.filter(course => course.level === level);
    }

    if(semester){
        filteredCourses = filteredCourses.filter(c => c.semester === semester);
    }

    if(minCredits > maxCredits){
        res.status(400).json({ error: "Invalid credits range" });
        return;
    }
    if(instructor){
        filteredCourses = filteredCourses.filter(c=> c.instructor?.toLocaleLowerCase().includes(instructor.toLowerCase()));
    }

    res.json(filteredCourses);
});

app.use((req, res, next)=>{
    res.status(404).send('404 page not found!');
})
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
