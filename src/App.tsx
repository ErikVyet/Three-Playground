import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import IntroductionView from './views/IntroductionView';
import ArchimedeanSpiralView from './views/ArchimedeanSpiralView';
import DashBoardView from './views/DashboardView';
import DiceView from './views/DiceView';
import ModelShowcaseView from './views/ModelShowcaseView';
import ShowroomView from './views/ShowroomView';
import WritingTestView from './views/WritingTestView';
import WaterView from './views/WaterView';

export default function App() {
    const browserRouter = createBrowserRouter(
        createRoutesFromElements(
            <Route>
                <Route element={<MainLayout/>}>
                    <Route index element={<IntroductionView/>}/>
                    <Route path={"particles"}>
                        <Route path={"archimedean-spiral"} element={<ArchimedeanSpiralView/>}/>
                    </Route>
                    <Route path={"others"}>
                        <Route path={"dashboard"} element={<DashBoardView/>}/>
                        <Route path={"dice"} element={<DiceView/>}/>
                        <Route path={"model-showcase"} element={<ModelShowcaseView/>}/>
                        <Route path={"showroom"} element={<ShowroomView/>}/>
                        <Route path={"writing-test"} element={<WritingTestView/>}/>
                        <Route path={"water"} element={<WaterView/>}/>
                    </Route>
                </Route>
            </Route>
        )
    );

    return (
        <RouterProvider router={browserRouter}/>
    );
}