// Load environment variables from .env file
require('dotenv').config();

// Import mongoose library
const mongoose = require('mongoose');

// ─────────────────────────────────────────────
// 1. CONNECT TO MONGODB USING THE URI FROM .env
// ─────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// ─────────────────────────────────────────────
// 2. DEFINE THE PERSON SCHEMA
// ─────────────────────────────────────────────
// A Schema maps to a MongoDB collection and defines the shape of the documents.
const personSchema = new mongoose.Schema({
  // name is required — saving will fail if it's missing
  name: { type: String, required: true },

  // age is a simple number field
  age: { type: Number },

  // favoriteFoods is an array of strings
  favoriteFoods: { type: [String] },
});

// Create the Person model from the schema
// Mongoose will create/use a collection named "people" (plural of "Person")
const Person = mongoose.model('Person', personSchema);

// ─────────────────────────────────────────────
// 3. CREATE AND SAVE A SINGLE RECORD
// ─────────────────────────────────────────────
const createAndSavePerson = (done) => {
  // Instantiate a new Person document using the constructor
  const person = new Person({
    name: 'Alice',
    age: 28,
    favoriteFoods: ['pizza', 'sushi'],
  });

  // Save the document to the database
  // The callback follows Node convention: first arg is error, second is the saved data
  person.save(function (err, data) {
    if (err) return done(err); // Pass the error to done if something went wrong
    done(null, data);          // Pass the saved document to done on success
  });
};

// ─────────────────────────────────────────────
// 4. CREATE MANY RECORDS WITH Model.create()
// ─────────────────────────────────────────────
const createManyPeople = (arrayOfPeople, done) => {
  // Model.create() accepts an array of objects and saves them all at once
  Person.create(arrayOfPeople, function (err, people) {
    if (err) return done(err);
    done(null, people); // people is an array of the saved documents
  });
};

// ─────────────────────────────────────────────
// 5. FIND ALL PEOPLE WITH A GIVEN NAME
// ─────────────────────────────────────────────
const findPeopleByName = (personName, done) => {
  // Model.find() returns an array of all matching documents
  // Pass a query object as the first argument
  Person.find({ name: personName }, function (err, people) {
    if (err) return done(err);
    done(null, people);
  });
};

// ─────────────────────────────────────────────
// 6. FIND ONE PERSON BY FAVORITE FOOD
// ─────────────────────────────────────────────
const findOneByFood = (food, done) => {
  // Model.findOne() returns only the FIRST matching document it finds
  // We search inside the favoriteFoods array using the food argument
  Person.findOne({ favoriteFoods: food }, function (err, person) {
    if (err) return done(err);
    done(null, person);
  });
};

// ─────────────────────────────────────────────
// 7. FIND A PERSON BY _id
// ─────────────────────────────────────────────
const findPersonById = (personId, done) => {
  // Model.findById() searches by the unique MongoDB _id field
  Person.findById(personId, function (err, person) {
    if (err) return done(err);
    done(null, person);
  });
};

// ─────────────────────────────────────────────
// 8. FIND, EDIT, THEN SAVE (classic update)
// ─────────────────────────────────────────────
const findEditThenSave = (personId, done) => {
  // First, find the person by their _id
  Person.findById(personId, function (err, person) {
    if (err) return done(err);

    // Add "hamburger" to the person's favoriteFoods array
    person.favoriteFoods.push('hamburger');

    // Save the updated document back to the database
    person.save(function (err, updatedPerson) {
      if (err) return done(err);
      done(null, updatedPerson);
    });
  });
};

// ─────────────────────────────────────────────
// 9. FIND ONE AND UPDATE (set age to 20)
// ─────────────────────────────────────────────
const findAndUpdate = (personName, done) => {
  // The update object uses MongoDB's $set operator to change specific fields
  const ageToSet = 20;

  // findOneAndUpdate(query, update, options, callback)
  // { new: true } tells Mongoose to return the UPDATED document, not the original
  Person.findOneAndUpdate(
    { name: personName },        // Search condition
    { $set: { age: ageToSet } }, // The update to apply
    { new: true },               // Return the modified document
    function (err, updatedPerson) {
      if (err) return done(err);
      done(null, updatedPerson);
    }
  );
};

// ─────────────────────────────────────────────
// 10. DELETE ONE PERSON BY _id
// ─────────────────────────────────────────────
const removeById = (personId, done) => {
  // findByIdAndRemove() finds the document by _id, removes it, and returns it
  Person.findByIdAndRemove(personId, function (err, removedPerson) {
    if (err) return done(err);
    done(null, removedPerson);
  });
};

// ─────────────────────────────────────────────
// 11. DELETE MANY PEOPLE BY NAME
// ─────────────────────────────────────────────
const removeManyPeople = (done) => {
  // The name to delete — hardcoded as per the instructions
  const nameToRemove = 'Mary';

  // Model.remove() deletes ALL documents matching the query
  // It does NOT return the deleted documents, but a result object with the count
  Person.remove({ name: nameToRemove }, function (err, result) {
    if (err) return done(err);
    done(null, result); // result looks like: { n: 2, ok: 1, deletedCount: 2 }
  });
};

// ─────────────────────────────────────────────
// 12. CHAIN QUERY HELPERS
// ─────────────────────────────────────────────
const queryChain = (done) => {
  // The food we are filtering by
  const foodToSearch = 'burritos';

  // Chain multiple query helpers together before executing:
  // .find()   → filter people who like burritos
  // .sort()   → sort results alphabetically by name (ascending)
  // .limit()  → only return 2 documents
  // .select() → exclude the age field from results (hide it)
  // .exec()   → execute the query and call the callback
  Person.find({ favoriteFoods: foodToSearch })
    .sort({ name: 1 })        // 1 = ascending (A → Z), -1 = descending
    .limit(2)                 // Maximum 2 results
    .select('-age')           // The minus sign (-) means EXCLUDE this field
    .exec(function (err, people) {
      if (err) return done(err);
      done(null, people);
    });
};

// ─────────────────────────────────────────────
// EXPORT ALL FUNCTIONS
// ─────────────────────────────────────────────
// Export everything so the test suite or other files can use them
exports.PersonModel = Person;
exports.createAndSavePerson = createAndSavePerson;
exports.findPeopleByName = findPeopleByName;
exports.findOneByFood = findOneByFood;
exports.findPersonById = findPersonById;
exports.findEditThenSave = findEditThenSave;
exports.findAndUpdate = findAndUpdate;
exports.createManyPeople = createManyPeople;
exports.removeById = removeById;
exports.removeManyPeople = removeManyPeople;
exports.queryChain = queryChain;
