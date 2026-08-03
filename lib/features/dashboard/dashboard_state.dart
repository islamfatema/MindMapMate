class DashboardState {
  final String greeting;
  final int notifications;
  final bool online;

  const DashboardState({
    this.greeting = "Welcome back, Faru",
    this.notifications = 0,
    this.online = true,
  });

  DashboardState copyWith({
    String? greeting,
    int? notifications,
    bool? online,
  }) {
    return DashboardState(
      greeting: greeting ?? this.greeting,
      notifications: notifications ?? this.notifications,
      online: online ?? this.online,
    );
  }
}
