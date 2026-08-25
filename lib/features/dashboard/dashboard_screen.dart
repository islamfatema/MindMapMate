import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'dashboard_controller.dart';

import 'widgets/dashboard_header.dart';
import 'widgets/astra_hero.dart';
import 'widgets/faru_income_card.dart';
import 'widgets/mission_card.dart';
import 'widgets/quick_services.dart';
import 'widgets/recent_activity.dart';
import 'widgets/stats_card.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => DashboardController()..initialize(),
      child: Consumer<DashboardController>(
        builder: (context, controller, child) {
          return Scaffold(
            backgroundColor: const Color(0xff0B1020),
            body: SafeArea(
              child: controller.loading
                  ? const Center(child: CircularProgressIndicator())
                  : SingleChildScrollView(
                      padding: const EdgeInsets.all(20),
                      child: Column(
                        children: const [
                          
                          DashboardHeader(),

                          SizedBox(height: 25),

                          AstraHero(),

                          SizedBox(height: 25),

                          FaruIncomeCard(),

                          SizedBox(height: 25),

                          QuickServices(),

                          SizedBox(height: 25),

                          MissionCard(),

                          SizedBox(height: 25),

                          StatsCard(),

                          SizedBox(height: 25),

                          RecentActivity(),
                        ],
                      ),
                    ),
            ),
          );
        },
      ),
    );
  }
}
