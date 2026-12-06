interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const me: CohortMember = {
  name: "Farhiya Nuriye",
  location: "Garissa, Kenya",
  goals: [
    "learn to build full-stack apps with React and Flask",
    "ship community projects that solve real local problems",
    "become a confident, job-ready software engineer",
  ],
  githubUrl: "https://github.com/farhiyaomar",
};

function introduce(member: CohortMember): string {
  return `Hi, I'm ${member.name} from ${member.location}, and I'm here to ${member.goals[0]}.`;
}

console.log(introduce(me));