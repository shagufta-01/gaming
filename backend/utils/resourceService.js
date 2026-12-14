const createResource = async (Model, data) => {
    try {
        const resource = await Model.create(data);
        return resource;
    } catch (error) {
        console.error(`Error creating ${Model.modelName}:`, error);
        throw error;
    }
};

module.exports = {
    createResource
};
