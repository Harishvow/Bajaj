const express = require('express');
const cors = require('cors');


const app = express();
app.use(express.json());
app.use(cors());
const USER_ID="HC0216";
const EMAIL="harish98@srmuniversity.edu.in";
const ROLL="60";
app.post('/bfhl',(req,res)=>{
       let data = [];
        if (req.body && req.body.data) {
            data = req.body.data;}

    let valid = [];
    let invalid_entries = [];

    for (let str of data) {
        if (typeof str === "string") {
            let s = str.trim();

            if (/^[A-Z]->[A-Z]$/.test(s) && s[0] !== s[3]) {
                valid.push(s);
            } else {
                invalid_entries.push(str);
            }
        } else {
            invalid_entries.push(str);
        }
    }

    let seen = new Set();
    let duplicate_edges = [];
    let unique = [];

    for (let edge of valid) {
        if (seen.has(edge)) {
            if (!duplicate_edges.includes(edge)) {
                duplicate_edges.push(edge);
            }
        } else {
            seen.add(edge);
            unique.push(edge);
        }
    }

    let graph = {};
    let childSet = new Set();

    for (let edge of unique) {
        let [parent, child] = edge.split("->");
        if (!graph[parent]) graph[parent] = [];
        graph[parent].push(child);

        childSet.add(child);
    }
    let allNodes = new Set();

    unique.forEach(e => {
        let [p, c] = e.split("->");
        allNodes.add(p);
        allNodes.add(c);
    });
    function getDepth(node) {
    let max = 0;

    for (let child of (graph[node] || [])) {
        max = Math.max(max, getDepth(child));
    }

    return max + 1;
}

    function build(node, visited = new Set()) {
    if (visited.has(node)) return "cycle";
    visited.add(node);

    let obj = {};

    for (let child of (graph[node] || [])) {
            let res = build(child, new Set(visited));

            if (res === "cycle") return "cycle";

            obj[child] = res;
        }

        return obj;
    }

    let roots = [...allNodes].filter(node => !childSet.has(node));
    
    let hierarchies = [];
let total_cycles = 0;

for (let root of roots) {
    let tree = build(root);

    if (tree === "cycle") {
        hierarchies.push({
            root,
            tree: {},
            has_cycle: true
        });
        total_cycles++;
    } else {
        hierarchies.push({
            root,
            tree: { [root]: tree },
            depth: getDepth(root)
        });
    }
}

   
    res.json({

        user_id: USER_ID,
        email_id: EMAIL,
        college_roll_number: ROLL,
        hierarchies,
        invalid_entries,
        duplicate_edges,
        summary: {
            total_trees: hierarchies.length - total_cycles,
            total_cycles: total_cycles,
            largest_tree_root: roots[0] || "",
        }
    });
});
app.listen(3000, () => console.log("Server running"));
