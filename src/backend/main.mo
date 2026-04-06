import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  module Activity {
    public type Activity = {
      id : Nat;
      category : Text;
      subcategory : Text;
      quantity : Float;
      unit : Text;
      co2kg : Float;
      date : Text;
      note : Text;
    };

    public type ActivityInput = {
      category : Text;
      subcategory : Text;
      quantity : Float;
      unit : Text;
      co2kg : Float;
      date : Text;
      note : Text;
    };

    public func compareByDate(activity1 : Activity, activity2 : Activity) : Order.Order {
      Text.compare(activity1.date, activity2.date);
    };

    public func compare(activity1 : Activity, activity2 : Activity) : Order.Order {
      Nat.compare(activity1.id, activity2.id);
    };
  };

  public type UserProfile = {
    name : Text;
  };

  public type UserData = {
    activities : Map.Map<Nat, Activity.Activity>;
    nextActivityId : Nat;
    monthlyGoal : Float;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let userData = Map.empty<Principal, UserData>();

  // Helper function to get or create user data
  func getUserData(user : Principal) : UserData {
    switch (userData.get(user)) {
      case (?data) { data };
      case (null) {
        let newData : UserData = {
          activities = Map.empty<Nat, Activity.Activity>();
          nextActivityId = 0;
          monthlyGoal = 0.0;
        };
        userData.add(user, newData);
        newData;
      };
    };
  };

  // Helper function to update user data
  func updateUserData(user : Principal, data : UserData) {
    userData.add(user, data);
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Activity Management
  public shared ({ caller }) func addActivity(activity : Activity.ActivityInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add activities");
    };

    let data = getUserData(caller);
    let id = data.nextActivityId;

    let newActivity : Activity.Activity = {
      id;
      category = activity.category;
      subcategory = activity.subcategory;
      quantity = activity.quantity;
      unit = activity.unit;
      co2kg = activity.co2kg;
      date = activity.date;
      note = activity.note;
    };

    data.activities.add(id, newActivity);

    let updatedData : UserData = {
      activities = data.activities;
      nextActivityId = data.nextActivityId + 1;
      monthlyGoal = data.monthlyGoal;
    };
    updateUserData(caller, updatedData);

    id;
  };

  public query ({ caller }) func getActivities() : async [Activity.Activity] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view activities");
    };

    let data = getUserData(caller);
    data.activities.values().toArray().sort().reverse();
  };

  public shared ({ caller }) func deleteActivity(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete activities");
    };

    let data = getUserData(caller);
    switch (data.activities.get(id)) {
      case (null) {
        false;
      };
      case (_) {
        data.activities.remove(id);
        updateUserData(caller, data);
        true;
      };
    };
  };

  public query ({ caller }) func getCO2ByCategory() : async [(Text, Float)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view CO2 statistics");
    };

    let data = getUserData(caller);
    let allActivities = data.activities.values().toArray();

    let transport = allActivities.filter(func(activity) { activity.category == "transport" });
    let shopping = allActivities.filter(func(activity) { activity.category == "shopping" });
    let food = allActivities.filter(func(activity) { activity.category == "food" });
    let energy = allActivities.filter(func(activity) { activity.category == "energy" });

    let transportSum = transport.foldLeft(0.0, func(sum, a) { sum + a.co2kg });
    let shoppingSum = shopping.foldLeft(0.0, func(sum, a) { sum + a.co2kg });
    let foodSum = food.foldLeft(0.0, func(sum, a) { sum + a.co2kg });
    let energySum = energy.foldLeft(0.0, func(sum, a) { sum + a.co2kg });

    [("transport", transportSum), ("shopping", shoppingSum), ("food", foodSum), ("energy", energySum)];
  };

  public query ({ caller }) func getMonthlyGoal() : async Float {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view monthly goal");
    };

    let data = getUserData(caller);
    data.monthlyGoal;
  };

  public shared ({ caller }) func setMonthlyGoal(goal : Float) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set monthly goal");
    };

    let data = getUserData(caller);
    let updatedData : UserData = {
      activities = data.activities;
      nextActivityId = data.nextActivityId;
      monthlyGoal = goal;
    };
    updateUserData(caller, updatedData);
  };
};
