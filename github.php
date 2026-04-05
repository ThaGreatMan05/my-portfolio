<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');

$config =[
    'cache_enabled' => true,
    'cache_duration' => 3600,
    'cache_dir' => __DIR__.'/cache',
    'per_page' => 10,
    'sort' => 'updated',//updated,created,pushed,full_name
    'direction' => 'desc',
];

function getCache($key){
    global $config;
    
    if(!$config['cache_enabled'])
         return null;

    $cacheFile = $config['cache_dir'].'/'.$key.'.json';
    if(!file_exists($cacheFile)) 
        return null;

    $data = json_decode(file_get_contents($cacheFile), true);
    if (!$data || !isset($data['timestamp'])) 
        return null;

       if(time()-$data['timestamp'] >
        $config['cache_duration']) {
            unlink($cacheFile);
            return null;
       }
       return $data['data'];
}

function setCache($key, $data){
    global $config;

    if (!$config['cache_enabled']) 
        return;

    if (!is_dir($config['cache_dir'])) {
        mkdir($config['cache_dir'], 0755, true);
    }

    $cacheFile = $config['cache_dir'].'/'.$key.'.json';
    $cacheData = [
        'timestamp' => time(),
        'data' => $data
    ];
    file_put_contents($cacheFile, json_encode($cacheData), LOCK_EX);

}

function fetchGitHubRepos($username){
    global $config;

    $url = "https://api.github.com/users/" . urlencode($username) . "/repos?per_page=" . $config['per_page'].
        "&sort=" . $config['sort'] . "&direction=" . $config['direction'];

        $ch = curl_init();
        curl_setopt_array($ch,[
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_USERAGENT => 'PortfolioSite/1.0',
            CURLOPT_HTTPHEADER => [
                'Accept: application/vnd.github.v3+json'
            ]
            
        ]);
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        if ($error) {
            throw new Exception('cURL Error: ' .$error);
        }
        if ($httpCode !== 200) {
            throw new Exception('GitHub API Error: HTTP ' . $httpCode);
        }

        $data = json_decode($response, true);

        if( json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception('JSON Decode Error: ' . json_last_error_msg());
        }
        return $data;


}

 function ProcessRepos($repos){
    $processed = [];
    foreach ($repos as $repo){
        $processed[] =[
            'id' => $repo['id'],
            'name' => $repo['name'],
            'description' => $repo['description'],
            'html_url' => $repo['html_url'],
            'stargazers_count' => $repo['stargazers_count'],
            'forks_count' => $repo['forks_count'],
            'language' => $repo['language'],
            'updated_at' =>$repo['updated_at'],
            'created_at' =>$repo['created_at']
        ];
    }
    return $processed;
}

function fetchGitHubUser($username){
    $url = "https://api.github.com/users/" . urlencode($username);
    $ch = curl_init();

    curl_setopt_array($ch,[
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_USERAGENT => 'PortfolioSite/1.0',
        CURLOPT_HTTPHEADER =>[
            'Accept: application/vnd.github.v3+json'

        ]
    ]);
    $response = curl_exec($ch);
    curl_close($ch);

    return json_decode($response,true);
}


try{
    $username = isset($_GET['username']) ? trim($_GET['username']) : '';

    if(empty($username)){
        http_response_code(400);
        echo json_encode(['error' => 'Username parameter is required']);
        exit();
    }

 $username = preg_replace('/[^a-zA-Z0-9-]/', '', $username);
  if(empty($username)){
    http_response_code(400);
    echo json_encode(['error' => 'Invalid username']);
    exit();
  }

  $cacheKey = 'github_repos_' . $username;
  $cached = getCache($cacheKey);
  if($cached !== null){
    echo json_encode($cached);
    exit();
  }

  $repos = fetchGitHubRepos($username);
  $processedRepos = ProcessRepos($repos);
  setCache($cacheKey, $processedRepos);
  echo json_encode($processedRepos);

} catch (Exception $e){
    error_log("GitHub API error: ". $e -> getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch GitHub data']);
}

