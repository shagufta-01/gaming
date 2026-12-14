// Initialize an empty array to store data
const dataStore = [];

// Function to insert data into the array
module.exports = function insertData(item) {
  dataStore.push(item);
}

// Function to remove data from the array
module.exports = function removeData(item) {
  const index = dataStore.indexOf(item);
  if (index !== -1) {
    dataStore.splice(index, 1);
  }
}

// Function to check if data exists in the array
module.exports = function checkData(item) {
  return dataStore.includes(item.toString());
}

// Function to check data and insert if it doesn't exist, then remove after 10 seconds
module.exports = function checkAndInsertData(item) {
  if (!checkData(item.toString())) {
    insertData(item.toString());
    setTimeout(() => {
      removeData(item.toString());
    }, 10000); // 10 seconds in milliseconds
    return false; // Data inserted
  }
  return true; // Data already exists
}

// Function to check if both values exist in the array; insert if not, and return false
module.exports = function checkBothValues(value1, value2) {

  if (!dataStore.includes(value1.toString()) && !dataStore.includes(value2.toString())) {
    // At least one value is missing, so insert both
    insertData(value1.toString());
    insertData(value2.toString());
    setTimeout(() => {
      removeData(value1.toString());
      removeData(value2.toString());
    }, 10000); // 10 seconds in milliseconds
    // console.error(dataStore,'dataStore')
    return false;
  }
//   console.error('already have data')
  return true; // Both values already exist
}

