class Helper {
  hasRole(user, roles) {
    return user && roles.includes(user.role);
  }
  getSurrogacyTypeLabel(type) {
    switch (type) {
      case "GESTATIONAL":
        return "Gestational";
      case "TRADITIONAL":
        return "Traditional";
      case "BOTH":
        return "Gestational and Traditional Surrogacy";
      default:
        return "N/A";
    }
  }
  getNameByRole(role) {
    switch (role) {
      case "PARENT":
        return "Intended Parent";
      case "SURROGATE":
        return "Surrogate";
      case "AGENCY":
        return "Agency";
      default:
        return "N/A";
    }
  }
  getRelationshipStatusLabel(status) {
    switch (status) {
      case "SINGLE":
        return "Single";
      case "MARRIED":
        return "Married";
      case "IN_RELATIONSHIP":
        return "In a Relationship";
      default:
        return "N/A";
    }
  }
}

const helper = new Helper();

export default helper;
