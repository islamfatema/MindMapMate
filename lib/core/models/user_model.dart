class UserModel {
  final String uid;
  final String name;
  final String email;
  final String photo;
  final int coins;
  final String plan;
  final DateTime createdAt;

  UserModel({
    required this.uid,
    required this.name,
    required this.email,
    required this.photo,
    required this.coins,
    required this.plan,
    required this.createdAt,
  });

  Map<String, dynamic> toMap() {
    return {
      'uid': uid,
      'name': name,
      'email': email,
      'photo': photo,
      'coins': coins,
      'plan': plan,
      'createdAt': createdAt.toIso8601String(),
    };
  }

  factory UserModel.fromMap(Map<String, dynamic> map) {
    return UserModel(
      uid: map['uid'] ?? '',
      name: map['name'] ?? '',
      email: map['email'] ?? '',
      photo: map['photo'] ?? '',
      coins: map['coins'] ?? 100,
      plan: map['plan'] ?? 'Free',
      createdAt: DateTime.parse(map['createdAt']),
    );
  }
}
