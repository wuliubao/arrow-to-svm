"""给 parity.js 用：把 ref/layerN.py 里算好的那些数打印出来"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ref'))
print(json.dumps(__import__('layer' + sys.argv[1]).O))
