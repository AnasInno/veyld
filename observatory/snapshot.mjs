import {
  getOverview,
  getFullHistory,
  getActionDistribution,
  getCommsHistory,
  getGenerationDistribution,
  getRecentSignals,
  getAgentSnapshots,
  getRecentMacros,
  getRecentEvents,
  getBrainHistory,
  getSpeciesHistory,
  getLatestSpecies,
  getEcologyHistory,
  getEffectorActivity,
  getEffectorHistory,
  getStoryChapters,
  getSubstrateTopology,
  getAgentPositions,
  getNodeEnergyData,
  getSimulationStartTime,
} from "./src/lib/db.ts";

export function snapshot(){
    const overview = getOverview();
    const fullHistory = getFullHistory(300);
    const actionDistribution = getActionDistribution(500);
    const commsHistory = getCommsHistory(150);
    const generationDist = getGenerationDistribution();
    const recentSignals = getRecentSignals(60);
    const agentSnapshots = getAgentSnapshots();
    const recentMacros = getRecentMacros(25);
    const recentEvents = getRecentEvents(50);
    const brainHistory = getBrainHistory(300);
    const speciesHistory = getSpeciesHistory(300);
    const latestSpecies = getLatestSpecies();
    const ecologyHistory = getEcologyHistory(300);
    const effectorActivity = getEffectorActivity(500);
    const effectorHistory = getEffectorHistory(2000);
    const storyChapters = getStoryChapters();
    const substrateTopology = getSubstrateTopology();
    const agentPositions = getAgentPositions();
    const nodeEnergyData = getNodeEnergyData();
    const simulationStartTime = getSimulationStartTime();

    return ({
      overview,
      fullHistory,
      actionDistribution,
      commsHistory,
      generationDist,
      recentSignals,
      agentSnapshots,
      recentMacros,
      recentEvents,
      brainHistory,
      speciesHistory,
      latestSpecies,
      ecologyHistory,
      effectorActivity,
      effectorHistory,
      storyChapters,
      substrateTopology,
      agentPositions,
      nodeEnergyData,
      simulationStartTime,
      timestamp: Date.now(),
    });
}
